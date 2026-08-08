import Link from "next/link";

export function NavItem({ name, url }: { name: string; url: string }) {
  return (
	<li className="mx-6">
		<Link href={url}>{name}</Link>
	</li>
  );
}
