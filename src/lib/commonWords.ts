// Everyday English words, from stopwords-iso (MIT licence). A question is not penalised for using one the site lacks.
export const COMMON = new Set(
    `
    tis twas able ableabout about above abroad abst accordance according accordingly across act actually added adj
    adopted affected affecting affects after afterwards again against ago ahead aint all allow allows almost alone
    along alongside already also although always amid amidst among amongst amoungst amount and announce another
    any anybody anyhow anymore anyone anything anyway anyways anywhere apart apparently appear appreciate
    appropriate approximately are area areas aren arent arise around arpa aside ask asked asking asks associated
    auth available away awfully back backed backing backs backward backwards became because become becomes
    becoming been before beforehand began begin beginning beginnings begins behind being beings believe below
    beside besides best better between beyond big bill billion biol both bottom brief briefly but buy cmon call
    came can cant cannot caption case cases cause causes certain certainly changes clear clearly click com come
    comes computer con concerning consequently consider considering contain containing contains copy corresponding
    could couldve couldn couldnt course cry currently dare darent date dear definitely describe described despite
    detail did didn didnt differ different differently directly does doesn doesnt doing don dont done doubtful
    down downed downing downs downwards due during each early edu effect eight eighty either eleven else elsewhere
    empty end ended ending ends enough entirely especially etal etc even evenly ever evermore every everybody
    everyone everything everywhere exactly example except face faces fact facts fairly far farther felt few fewer
    fifteen fifth fifty fify fill find finds fire first five fix followed following follows for forever former
    formerly forth forty forward found four free from front full fully further furthered furthering furthermore
    furthers gave general generally get gets getting give given gives giving gmt goes going gone good goods got
    gotten gov great greater greatest greetings group grouped grouping groups had hadnt half happens hardly has
    hasn hasnt have haven havent having hed hell hes hello help hence her here heres hereafter hereby herein
    hereupon hers herself herse hid high higher highest him himself himse his hither home homepage hopefully how
    howd howll hows howbeit however htm html http hundred ill ive ignored immediate immediately importance
    important inasmuch inc indeed index indicate indicated indicates information inner inside insofar instead int
    interest interested interesting interests into invention inward isn isnt itd itll its itself itse join just
    keep keeps kept keys kind knew know known knows large largely last lately later latest latter latterly least
    length less lest let lets like liked likely likewise line little long longer longest look looking looks low
    lower ltd made mainly make makes making man many may maybe maynt mean means meantime meanwhile member members
    men merely microsoft might mightve mightnt mil mill million mine minus miss more moreover most mostly move mrs
    msie much mug must mustve mustnt myself myse name namely nay near nearly necessarily necessary need needed
    needing neednt needs neither net netscape never neverf neverless nevertheless new newer newest next nine
    ninety noone nobody non none nonetheless nor normally nos not noted nothing notwithstanding novel now nowhere
    null number numbers obtain obtained obviously off often okay old older oldest omitted once one ones only onto
    open opened opening opens opposite ord order ordered ordering orders org other others otherwise ought oughtnt
    our ours ourselves out outside over overall owing own page pages part parted particular particularly parting
    parts past per perhaps place placed places please plus pmid point pointed pointing points poorly possible
    possibly potentially predominantly present presented presenting presents presumably previously primarily
    probably problem problems promptly proud provided provides put puts que quickly quite ran rather readily
    really reasonably recent recently ref refs regarding regardless regards related relatively research reserved
    respectively resulted resulting results right ring room rooms round run said same saw say saying says sec
    second secondly seconds section see seeing seem seemed seeming seems seen sees self selves sensible sent
    serious seriously seven seventy several shall shant she shed shell shes should shouldve shouldn shouldnt show
    showed showing shown showns shows side sides significant significantly similar similarly since sincere site
    six sixty slightly small smaller smallest some somebody someday somehow someone somethan something sometime
    sometimes somewhat somewhere soon sorry specifically specified specify specifying state states still stop
    strongly sub substantially successfully such sufficiently suggest sup sure system take taken taking tell ten
    tends test text than thank thanks thanx that thatll thats thatve the their theirs them themselves then thence
    there thered therell therere theres thereve thereafter thereby therefore therein thereof thereto thereupon
    these they theyd theyll theyre theyve thick thin thing things think thinks third thirty this thorough
    thoroughly those thou though thoughh thought thoughts thousand three throug through throughout thru thus til
    till tip today together too took top toward towards tried tries trillion truly try trying turn turned turning
    turns twelve twenty twice two under underneath undoing unfortunately unless unlike unlikely until unto upon
    ups upwards use used useful usefully usefulness uses using usually uucp value various versus very via viz vol
    vols want wanted wanting wants was wasn wasnt way ways wed well were weve web webpage website welcome wells
    went weren werent what whatd whatll whats whatve whatever when whend whenll whens whence whenever where whered
    wherell wheres whereafter whereas whereby wherein whereupon wherever whether which whichever while whilst whim
    whither who whod wholl whos whoever whole whom whomever whose why whyd whyll whys widely width will willing
    wish with within without won wont wonder words work worked working works world would wouldve wouldn wouldnt
    www year years yes yet you youd youll youre youve young younger youngest your yours yourself yourselves zero
    `
        .trim()
        .split(/\s+/),
);
