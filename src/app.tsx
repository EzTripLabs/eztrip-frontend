import { LoginPage } from "./pages/auth/login/page";
import { RegisterPage } from "./pages/auth/register/page";

export function App() {
  return (
    <div>
      <span className="text-green-600 text-2xl">Hello world!</span>
      <RegisterPage />
      <LoginPage />
    </div>
  )
}
