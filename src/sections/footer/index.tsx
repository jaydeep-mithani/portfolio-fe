const Footer = () => {
  return (
    <footer className="py-8 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-6 text-center">
        <p className="text-gray-400">
          © {new Date().getFullYear()} Jaydeep Mithani. Crafted with
          <span className="text-red-500"> ♥ </span>using Next.js & Tailwind CSS
        </p>
      </div>
    </footer>
  );
};

export default Footer;
