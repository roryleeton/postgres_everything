import { NavItem } from "./NavItem";

export function NavBar() {
  return (
	<nav>
		<ol className="flex justify-center">
			<NavItem name="dashboard" url="/" />
			<NavItem name="products" url="/products" />
		</ol>
	</nav>
  );
}
