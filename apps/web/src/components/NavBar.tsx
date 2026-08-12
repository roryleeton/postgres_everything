import { NavItem } from "./NavItem";

/** Primary site navigation listing the app's top-level routes. */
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
