// app/admin/layout.js
'use client';

import { UserProvider } from "../../context/UserContext";
import { LanguageProvider } from "../../context/LanguageContext";
import { DarkModeProvider } from "@/context/DarkModeContext";
import AdminLayoutStructure from "../../components/AdminLayoutStructure";

export default function AdminLayout({ children }) {
  return (
    <UserProvider>
      <LanguageProvider>
        <DarkModeProvider>
          <AdminLayoutStructure>{children}</AdminLayoutStructure>
        </DarkModeProvider>
      </LanguageProvider>
    </UserProvider>
  );
}