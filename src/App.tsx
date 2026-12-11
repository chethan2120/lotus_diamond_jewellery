import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Certificates } from "./pages/Certificates";
import { CollectionPage, CollectionShowroom } from "./pages/Collection";
import { Consult } from "./pages/Consult";
import { ArchivePage } from "./pages/Archive";
import { Home } from "./pages/Home";
import { PiecePage } from "./pages/Piece";
import { Studio } from "./pages/Studio";
import { VelvetCollection } from "./pages/VelvetCollection";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="white" element={<Home />} />
        <Route path="velvet" element={<VelvetCollection />} />
        <Route path="collection" element={<CollectionShowroom />} />
        <Route path="rings" element={<CollectionPage which="rings" />} />
        <Route path="bands" element={<CollectionPage which="bands" />} />
        <Route path="earrings" element={<CollectionPage which="earrings" />} />
        <Route path="piece/:id" element={<PiecePage />} />
        <Route path="archive" element={<ArchivePage />} />
        <Route path="certificates" element={<Certificates />} />
        <Route path="consult" element={<Consult />} />
        <Route path="showroom" element={<Studio />} />
      </Route>
    </Routes>
  );
}
