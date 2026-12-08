import { NoURLArgsPathDef, applyLayout } from "gena-app";
import { EditorPage, LoginPage } from "./pages";
import { ExtendedRoute, Layout } from "./components/Layout";
import { Role } from "./components/RequiredAuthentication";
import { PUBLIC_URL } from "./env";
import { IFrame } from "pages/dashboard/IFrame";
import { Navigate, useLocation } from "react-router";

const None = () => <h1>Not supposed to see this page</h1>;

// the editor moved from /editor to /mineral-site; keep old links (and their filters) working
const LegacyEditorRedirect = () => {
  const { search } = useLocation();
  return <Navigate replace to={`${routes.editor.pathDef}${search}`} />;
};

/*************************************************************************************
 * Definitions for routes in this application
 */
export const routes = {
  login: new NoURLArgsPathDef({
    component: LoginPage,
    pathDef: `${PUBLIC_URL}/login`,
    exact: true,
    querySchema: {
      // where to send the user after a successful login -- set by
      // RequiredAuthentication when it redirects an unauthenticated visit
      next: "optionalstring",
    },
  }),
  dashboard: new NoURLArgsPathDef({
    component: () => <IFrame relurl="/dashboard/" />,
    pathDef: `${PUBLIC_URL}/`,
    exact: true,
  }),
  mapview: new NoURLArgsPathDef({
    component: () => <IFrame relurl="/dashboard/mapview" />,
    pathDef: `${PUBLIC_URL}/map-view`,
    exact: true,
  }),
  gradeTonnage: new NoURLArgsPathDef({
    component: () => <IFrame relurl="/dashboard/gtmodel" />,
    pathDef: `${PUBLIC_URL}/grade-tonnage`,
    exact: true,
  }),
  byproduct: new NoURLArgsPathDef({
    component: () => <IFrame relurl="/dashboard/byproduct" />,
    pathDef: `${PUBLIC_URL}/byproduct`,
    exact: true,
  }),
  geochem: new NoURLArgsPathDef({
    component: () => <IFrame relurl="/geochem/" />,
    pathDef: `${PUBLIC_URL}/geochem`,
    exact: true,
  }),
  editor: new NoURLArgsPathDef({
    component: EditorPage,
    // the Mineral Site Data tab
    pathDef: `${PUBLIC_URL}/mineral-site`,
    exact: true,
    querySchema: {
      commodity: "optionalstring",
      depositType: "optionalstring",
      country: "optionalstring",
      stateOrProvince: "optionalstring",
    },
  }),
  legacyEditor: new NoURLArgsPathDef({
    component: LegacyEditorRedirect,
    pathDef: `${PUBLIC_URL}/editor`,
    exact: true,
  }),
};

(window as any)._routes = routes;

export const extendedRoutes: Record<keyof typeof routes, ExtendedRoute> = {
  login: {
    route: routes.login,
    role: Role.Public,
  },
  dashboard: {
    route: routes.dashboard,
    role: Role.Public,
  },
  mapview: {
    name: "Map View",
    route: routes.mapview,
    role: Role.Public,
  },
  gradeTonnage: {
    name: "Grade-Tonnage Model",
    route: routes.gradeTonnage,
    role: Role.Public,
  },
  editor: {
    name: "Mineral Site Data",
    loggedInName: "Mineral Site Data Editor",
    route: routes.editor,
    // anyone can browse the editor read-only; logging in unlocks editing
    role: Role.Public,
  },
  byproduct: {
    name: "By-Product Data",
    route: routes.byproduct,
    role: Role.Public,
  },
  geochem: {
    // Role.User (not Public like the other IFrame tabs above): GeoChem access is
    // meant to require MinMod login first, per the original request -- unlike the
    // read-only dashboard views, this tab is for curators making edits.
    name: "GeoChem",
    route: routes.geochem,
    role: Role.User,
  },
  legacyEditor: {
    // not in the nav: only redirects old /editor links to /mineral-site
    route: routes.legacyEditor,
    role: Role.Public,
  },
};

// Apply the Layout to all routes
applyLayout(routes, (component, name, routes) => {
  return Layout({ component, name, routes, extendedRoutes });
});
