
import ProtectedNav from "@/components/nav/ProtectedNav";
import { AuthProvider } from "@/context/AuthContext";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
    <div className="min-h-screen bg-gray-50">
      <ProtectedNav />
      <main>{children}</main>
    </div>
    </AuthProvider>
  );
}