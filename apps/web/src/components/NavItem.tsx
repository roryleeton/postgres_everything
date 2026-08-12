import Link from "next/link";

/**
 * A single link in the primary nav.
 *
 * @param props.name - Label text shown for the link.
 * @param props.url - Destination path passed to `next/link`.
 */
export function NavItem({ name, url }: { name: string; url: string }) {
  return (
	<li className="mx-6">
		<Link href={url}>{name}</Link>
	</li>
  );
}
