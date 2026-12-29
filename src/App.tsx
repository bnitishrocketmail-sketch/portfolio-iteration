import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import LabIndex from './lab/LabIndex';
import Iteration01 from './lab/01-sheet/Iteration01';
import Iteration04 from './lab/04-profile/Iteration04';
import System04 from './lab/04-profile/System04';
import OrbLab04 from './lab/04-profile/OrbLab04';
import Iteration02 from './lab/02-field/Iteration02';
import Iteration03 from './lab/03-console/Iteration03';
const Cards04 = lazy(() => import('./lab/04-profile/DataCards04')); /* its own chunk: not part of the portfolio */
const Iteration05 = lazy(() => import('./lab/05-night-desk/Iteration05')); /* its own chunk (30 Dec): a new iteration on test, so the live portfolio (04) does not carry it */

/* Routes. `/` points at the current iteration until one is adopted as the site. */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/lab/02b-field" replace />} />
        <Route path="/lab" element={<LabIndex />} />
        <Route path="/lab/01-sheet" element={<Iteration01 />} />
        <Route path="/lab/01-sheet/:view" element={<Iteration01 />} />
        <Route path="/lab/01-sheet/:view/:pid" element={<Iteration01 />} />
        <Route path="/lab/01b-sheet" element={<Iteration01 variant="b" />} />
        <Route path="/lab/01b-sheet/:view" element={<Iteration01 variant="b" />} />
        <Route path="/lab/01b-sheet/:view/:pid" element={<Iteration01 variant="b" />} />
        <Route path="/lab/04-profile/:view?" element={<Iteration04 />} />
        <Route path="/lab/04-profile/projects/:pid" element={<Iteration04 />} />
        <Route path="/lab/04-profile/lab/:lid" element={<Iteration04 />} /> {/* a Lab project's page, on the Lab tab (23 Oct) */} {/* a case study, on the Projects tab */} {/* one route for home and the sections, so a tab change never remounts the screen */}
        <Route path="/lab/04-cards" element={<Suspense fallback={null}><Cards04 /></Suspense>} /> {/* the home's data-card examples (17 Dec), unlinked */}
        <Route path="/lab/04-orb" element={<OrbLab04 />} /> {/* the Workflow page's orb, on its own while it is tuned */}
        <Route path="/lab/04-system" element={<System04 />} /> {/* 04's design system — not a page of the portfolio */}
        <Route path="/lab/05-night-desk" element={<Suspense fallback={null}><Iteration05 /></Suspense>} /> {/* 05 Night desk (30 Dec): on test, not linked from 04 */}
        <Route path="/lab/02-field" element={<Iteration02 />} />
        <Route path="/lab/02b-field" element={<Iteration02 palette="01" />} />
        <Route path="/lab/03-console" element={<Iteration03 />} />
        <Route path="/lab/03-console/:view" element={<Iteration03 />} />
        <Route path="/lab/03-console/:view/:pid" element={<Iteration03 />} />
        <Route path="*" element={<Navigate to="/lab" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
