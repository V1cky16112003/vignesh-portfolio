import { lazy, Suspense } from "react";

// The admin page and the public site load separately: visitors never download the admin code,
// and each side has its own global styles.
const Admin = lazy(async () => {
    await import("./index.css");
    return import("./admin/Admin");
});
const MainContainer = lazy(() => import("./components/MainContainer"));

const App = () => {
    const isAdmin = window.location.pathname.replace(/\/$/, "") === "/admin";
    return <Suspense fallback={null}>{isAdmin ? <Admin /> : <MainContainer />}</Suspense>;
};

export default App;
