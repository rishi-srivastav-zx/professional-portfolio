import Link from "next/link";

export function DesktopMenu() {
  return (
    <div className="header-menu d-none">
      <div className="main-menu">
        <nav className="tw-main-menu-content" aria-label="Main navigation">
          <ul>
            <li>
              <Link className="color-active" href="/">
                Home
              </Link>
            </li>
            <li>
              <Link href="/#about">About</Link>
            </li>
            <li>
              <Link href="/services">Services</Link>
            </li>
            <li>
              <Link href="/projects">Projects</Link>
            </li>
            <li>
              <Link href="/#experience">Experience</Link>
            </li>
            <li>
              <Link href="/blog">Blog</Link>
            </li>
            <li>
              <Link href="/#contact">Contact</Link>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
