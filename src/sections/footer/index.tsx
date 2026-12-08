import Link from "next/link";

const Footer = () => {
  return (
    <footer className="py-8 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-6 text-center">
        <p className="text-gray-400">
          © {new Date().getFullYear()} Jaydeep Mithani. Crafted with
          <span className="text-red-500"> ♥ </span>using Next.js & Tailwind CSS
        </p>
        <p className="mt-3 text-gray-400">
          This is the classic version of my portfolio.{" "}
          <Link
            href="/"
            className="inline-block text-purple-400 hover:text-purple-300 transition-colors"
          >
            Try the interactive one →
          </Link>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
