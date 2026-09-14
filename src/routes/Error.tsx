import { Link } from "react-router-dom";

export default function Error() {
  return (
    <div className="min-h-screen flex items-center justify-center  px-4 rounded-[25px]">
      <div className="text-center">
        <h1 className="text-8xl md:text-9xl font-bold text-red-500">404</h1>

        <h2 className="mt-4 text-2xl md:text-3xl font-semibold text-black">
          Page Not Found
        </h2>

        <p className="mt-3 text-black max-w-md mx-auto">
          Sorry, the page you are looking for doesn't exist or has been moved.
        </p>

        <Link
          to="/"
          replace
          className="inline-flex mt-8 px-6 py-3 bg-red-600 text-white hover:bg-white hover:text-red-700 rounded-[10px] font-medium  transition-all duration-300"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}