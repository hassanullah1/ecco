'use client'; // <-- MUST be first line

import { useUser } from "../context/UserContext";
import Loading from "./Loading";
import BootstrapInit from "../helper/BootstrapInit";
import RouteScrollToTop from "../helper/RouteScrollToTop";
import PhosphorIconInit from "../helper/PhosphorIconInit";

export default function LayoutContent({ children }) {
  const { loading } = useUser();

  return (
    <>
      {loading && <Loading />}
      <BootstrapInit />
      <PhosphorIconInit />
      <RouteScrollToTop />
      {children}
    </>
  );
}
