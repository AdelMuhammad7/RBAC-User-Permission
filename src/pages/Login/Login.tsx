import { RiSecurePaymentFill } from "react-icons/ri";
import LoginForm from "./LoginForm";

function Login() {
  return (
    <div className="bg-background p-5">
      <div className="flex flex-col justify-center items-center">
        <div className="p-2 rounded bg-secondary">
          <RiSecurePaymentFill className="text-[25px] text-blue-500" />
        </div>
        <p className="text-[50px]">System Permissions</p>
        <p className="text-[22px]">Enterprise RBAC Authentication</p>
      </div>

      {/* form */}
      <LoginForm />
    </div>
  );
}

export default Login;
