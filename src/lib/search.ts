import { COMMON } from "./commonWords";

// Finds the passage that best answers a typed question, and declines when nothing on the site does.
// Keyword ranking (BM25) and similarity ranking (TF-IDF plus letter trigrams, for typos) are merged by rank.

export type Passage = { id: number; chat: string; label: string; text: string };
export type Hit = { passage: Passage; keyword: number };
export type Result = {
    ok: boolean;
    // Share of the question's rare words that the best passages contain, from 0 to 1.
    coverage: number;
    // Words in the question that appear nowhere on the site.
    missing: string[];
    hits: Hit[];
    answer: string;
};
export type Search = (question: string) => Result;

const MIN_COVERAGE = 0.45;
const MAX_MISSING = 0.4;

const wordSet = (text: string) => new Set(text.trim().split(/\s+/));

const STOP = wordSet(`
    a an and are as at be been but by can could did do does for from had has have he her him his how i if in into is it
    its just me my of on or our she so some than that the their them then there these they this those to too up us was we
    were what when where which who why will with would you your about tell show give please any get got vignesh sivakumar
    ram know much many ever also really use used using find found done make made whats hows wheres whos im youre ive kind
    sort thing things without happens happen
`);

// Everyday words mapped to the words this site uses.
const SYNONYMS = new Map(
    Object.entries({
        leak: "leakage",
        leaked: "leakage",
        leaking: "leakage",
        job: "experience",
        jobs: "experience",
        career: "experience",
        worked: "experience",
        start: "joiner immediate available",
        join: "joiner immediate available",
        availability: "joiner available",
        hire: "available joiner",
        hiring: "available joiner",
        notice: "joiner immediate",
        degree: "msc tech university college",
        education: "msc college coursework",
        university: "king college srm institute",
        studied: "msc college coursework",
        study: "msc college coursework",
        modules: "coursework",
        masters: "msc",
        master: "msc",
        postgraduate: "msc",
        bachelors: "tech",
        undergraduate: "tech",
        undergrad: "tech",
        located: "location chennai",
        based: "location chennai",
        relocate: "anywhere",
        mail: "email",
        contact: "email phone",
        reach: "email phone",
        call: "phone",
        certificate: "certifications",
        certificates: "certifications",
        certified: "certifications",
        paper: "publication survey",
        papers: "arxiv publication",
        published: "published publication",
        thesis: "dissertation benchmark leakage",
        dissertation: "benchmark leakage",
        eeg: "eeg eye",
        finetune: "fine tuned lora",
        finetuned: "fine tuned lora",
        finetuning: "fine tuned lora",
        security: "security authorization owasp",
        movie: "movie premiere seats",
        cinema: "movie premiere seats",
        ticket: "ticket seats checkout",
        tickets: "ticket seats checkout",
        house: "household chores",
        choose: "selection pick",
        chooses: "selection pick",
        pick: "selection",
        fast: "latency",
        speed: "latency",
        slow: "latency",
        traffic: "load requests",
        smaller: "cut",
        rag: "rag retrieval",
        vector: "pgvector embeddings",
        sources: "evidence cites",
        hallucinate: "critic evidence",
        hallucination: "critic evidence",
        hallucinations: "critic evidence",
        internship: "intern",
        internships: "intern",
        gpu: "gpus a100 t4",
        bot: "agent",
        providers: "gateway",
        platforms: "vercel deployed",
        badly: "losses short",
        unavailable: "fallback down",
        shuffle: "splitting windows",
        shuffled: "splitting windows",
        told: "alert",
    }),
);

// Words that say little about the topic when a more specific one is there too.
const GENERIC = wordSet("experience work working project projects skills role roles number numbers code data");

const stem = (word: string) =>
    word.length < 4 || /\d/.test(word)
        ? word
        : word
              .replace(/(?:ational|ation|ating|ated|ate)$/, "at")
              .replace(/(?:ibration|ibrated)$/, "ibrat")
              .replace(/ies$/, "y")
              .replace(/(?:sses)$/, "ss")
              .replace(/([^s])s$/, "$1")
              .replace(/(?:ing|ed)$/, "")
              .replace(/(.)\1$/, "$1")
              .replace(/e$/, "");

const split = (text: string) =>
    text
        .toLowerCase()
        .replace(/[’']/g, "")
        .match(/[a-z0-9]+(?:\.[0-9]+)?/g) ?? [];
const meaningful = (word: string) => word.length > 1 && !STOP.has(word);
const stems = (text: string) => split(text).filter(meaningful).map(stem);
const synonyms = (word: string) => SYNONYMS.get(word)?.split(" ").map(stem) ?? [];

const trigrams = (word: string) => {
    const padded = `^${word}$`;
    return Array.from({ length: Math.max(0, padded.length - 2) }, (_, i) => `#${padded.slice(i, i + 3)}`);
};

type Weights = Map<string, number>;
const count = (items: string[]): Weights => {
    const counts: Weights = new Map();
    for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);
    return counts;
};
const normalise = (vector: Weights) => {
    const length = Math.sqrt([...vector.values()].reduce((sum, v) => sum + v * v, 0)) || 1;
    for (const [key, v] of vector) vector.set(key, v / length);
    return vector;
};
const cosine = (a: Weights, b: Weights) => {
    const [small, large] = a.size > b.size ? [b, a] : [a, b];
    let sum = 0;
    for (const [key, v] of small) sum += v * (large.get(key) ?? 0);
    return sum;
};

const sentences = (text: string) =>
    text
        .replace(/(\b(?:Dr|vs|e\.g|i\.e))\./g, "$1\u0001")
        .replace(/([.!?:])\s+(?=[A-Z0-9“])/g, "$1\u0002")
        .split("\u0002")
        .map((s) => s.replace(/\u0001/g, "."));

export const createSearch = (passages: Passage[]): Search => {
    const docs = passages.map((passage) => {
        // The label counts twice, so naming a project favours its passages.
        const label = stems(passage.label);
        const words = [...label, ...label, ...stems(passage.text)];
        return { passage, words, counts: count(words), grams: count([...new Set(words)].flatMap(trigrams)) };
    });
    const total = docs.length;
    const seenIn = count(docs.flatMap((d) => [...d.counts.keys()]));
    const gramsIn = count(docs.flatMap((d) => [...d.grams.keys()]));
    const averageLength = docs.reduce((sum, d) => sum + d.words.length, 0) / (total || 1);

    const rarity = (word: string) => {
        const n = seenIn.get(word) ?? 0;
        return Math.log(1 + (total - n + 0.5) / (n + 0.5));
    };
    const rarest = rarity("\0");

    const vector = (counts: Weights, grams: Weights) => {
        const v: Weights = new Map();
        for (const [word, n] of counts) if (seenIn.has(word)) v.set(word, (1 + Math.log(n)) * rarity(word));
        for (const [gram, n] of grams) {
            const spread = gramsIn.get(gram);
            if (spread) v.set(gram, 0.28 * (1 + Math.log(n)) * Math.log(1 + total / spread));
        }
        return normalise(v);
    };
    const vectors = docs.map((d) => vector(d.counts, d.grams));

    const bm25 = (query: Weights, d: (typeof docs)[number]) => {
        let sum = 0;
        for (const [word, weight] of query) {
            const n = d.counts.get(word) ?? 0;
            sum += (weight * rarity(word) * n * 2.2) / (n + 1.2 * (0.25 + (0.75 * d.words.length) / averageLength));
        }
        return sum;
    };

    // The closest word on the site to a probable typo.
    const closest = (word: string) => {
        const grams = new Set(trigrams(word));
        let best = 0;
        let match: string | null = null;
        for (const other of seenIn.keys()) {
            if (other[0] !== word[0] || Math.abs(other.length - word.length) > 2) continue;
            const theirs = trigrams(other);
            const overlap = (theirs.filter((g) => grams.has(g)).length * 2) / (grams.size + theirs.length);
            if (overlap > best) [best, match] = [overlap, other];
        }
        return best >= 0.6 ? match : null;
    };

    return (question) => {
        let asked = [...new Set(split(question).filter(meaningful))];
        if (/where.*\blive\b/i.test(question)) asked = ["located", ...asked.slice(9)];

        const query: Weights = new Map();
        for (const word of asked) {
            query.set(stem(word), GENERIC.has(word) && asked.length > 1 ? 0.3 : 1);
            for (const s of synonyms(word)) if (!query.has(s)) query.set(s, 0.75);
        }

        const missing: string[] = [];
        for (const word of asked) {
            const s = stem(word);
            if (seenIn.has(s) || synonyms(word).some((x) => seenIn.has(x))) continue;
            const typo = s.length > 4 ? closest(s) : null;
            if (typo) {
                query.delete(s);
                query.set(typo, 0.8);
            } else if (COMMON.has(word)) query.delete(s);
            else missing.push(word);
        }
        const topic = asked.filter((word) => {
            const s = stem(word);
            return missing.includes(word) || query.has(s) || query.has(closest(s) ?? "") || synonyms(word).length > 0;
        });

        const queryVector = vector(query, new Map([...query.keys()].flatMap(trigrams).map((g) => [g, 1])));
        const rank = (score: (i: number) => number) =>
            docs
                .map((_, i) => [score(i), i])
                .filter(([s]) => s > 0)
                .sort((a, b) => b[0] - a[0])
                .slice(0, 12)
                .map(([, i]) => i);
        const merged = new Map<number, number>();
        for (const ranking of [rank((i) => bm25(query, docs[i])), rank((i) => cosine(queryVector, vectors[i]))])
            ranking.forEach((i, place) => merged.set(i, (merged.get(i) ?? 0) + 1 / (20 + place)));
        const top = [...merged]
            .sort((a, b) => b[1] - a[1])
            .slice(0, 4)
            .map(([i]) => docs[i]);

        // Decline when the best passages do not cover the question's rarest words.
        const weigh = (word: string) => (missing.includes(word) ? rarest : rarity(stem(word)));
        const mass = topic.reduce((sum, word) => sum + weigh(word), 0) || 1;
        const covers = (d: (typeof docs)[number], word: string) => {
            const s = stem(word);
            if (d.counts.has(s) || synonyms(word).some((x) => d.counts.has(x))) return true;
            return !seenIn.has(s) && !missing.includes(word) && d.counts.has(closest(s) ?? "");
        };
        const coverage = Math.max(
            0,
            ...top.slice(0, 2).map(
                (d) =>
                    topic.reduce((sum, word) => {
                        if (!covers(d, word)) return sum;
                        return sum + (seenIn.has(stem(word)) ? rarity(stem(word)) : rarest * 0.7);
                    }, 0) / mass,
            ),
        );
        const ok =
            topic.length > 0 &&
            top.length > 0 &&
            coverage >= MIN_COVERAGE &&
            !missing.some((word) => rarity(stem(word)) / mass > MAX_MISSING);

        // A long passage is cut to the sentence that best matches the question.
        const quote = (text: string) => {
            if (text.length < 230) return text;
            const parts = sentences(text);
            const score = (part: string) => {
                const words = stems(part);
                let sum = 0;
                for (const [word, weight] of query) if (words.includes(word)) sum += weight * rarity(word);
                return sum / (1 + words.length / 40);
            };
            const best = parts.map((part, i) => [score(part), i]).sort((a, b) => b[0] - a[0])[0][1];
            let answer = parts[best];
            if (answer.length < 150 && parts[best + 1]) answer += ` ${parts[best + 1]}`;
            if (answer.length < 60 && parts[best - 1]) answer = `${parts[best - 1]} ${answer}`;
            return answer;
        };

        return {
            ok,
            coverage,
            missing,
            hits: top.map((d) => ({ passage: d.passage, keyword: bm25(query, d) })),
            answer: ok ? quote(top[0].passage.text) : "",
        };
    };
};
