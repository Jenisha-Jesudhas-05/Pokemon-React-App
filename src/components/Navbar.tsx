import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/pokemon", label: "Pokemon" }
];

function NavigationBar() {
  return (
    <nav className="bg-gray-900 border-b border-gray-700 shadow-md">
      <div className="mx-auto max-w-7xl flex items-center justify-between p-4 ">
       
        <h1 className="text-2xl font-bold text-yellow-400">Pokémon Explorer</h1>

       
        <div className="flex gap-4">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) =>
              `px-4 py-2 rounded-md font-medium transition-colors duration-200 ${
                isActive
                  ? "bg-yellow-400 text-black"
                  : "text-gray-300 hover:bg-gray-800 hover:text-yellow-400"
              }`
            }>
              {item.label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}

export { NavigationBar };
