"use client";
import { createContext, useContext } from "react";

export const AdminLayoutContext = createContext(null);

export function useAdminLayout() {
  return useContext(AdminLayoutContext);
}