import { Navigate } from "react-router-dom";

export default function MyListingsPage() {
  return <Navigate to="/marketplace?view=mine" replace />;
}
