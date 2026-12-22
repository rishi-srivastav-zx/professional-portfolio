export function DesktopMenu() {
  return (
    <div className="header-menu d-none">
      <div className="main-menu">
        <nav className="tw-main-menu-content">
          <ul>
            <li className="p-static has-dropdown">
              <a className="color-active" href="/">
                Home
              </a>
              <div className="tw-submenu submenu has-homemenu">
                <div className="row gx-6 row-cols-1 row-cols-md-1 row-cols-lg-2 row-cols-xl-2">
                  <div className="col homemenu">
                    <div className="homemenu-thumb tw-mb-4">
                      <img src="/assets/images/thumbs/home1.jpg" alt="home-one" />
                      <div className="homemenu-btn w-100">
                        <div className="tw-mb-2">
                          <a
                            className="bg-main-two-600 text-white fw-semibold tw-py-3 tw-text-sm d-inline-block hover-bg-white hover-text-heading menu-btn show-1"
                            href="/"
                          >
                            Multi Page
                          </a>
                        </div>
                      </div>
                    </div>
                    <div className="homemenu-content text-center">
                      <h4 className="homemenu-title">
                        <a href="/">Ceative Agency</a>
                      </h4>
                    </div>
                  </div>
                  <div className="col homemenu">
                    <div className="homemenu-thumb tw-mb-4">
                      <img src="/assets/images/thumbs/home2.jpg" alt="home-two" />
                      <div className="homemenu-btn w-100">
                        <div className="tw-mb-2">
                          <a
                            className="bg-main-two-600 text-white fw-semibold tw-py-3 tw-text-sm d-inline-block hover-bg-white hover-text-heading menu-btn show-1"
                            href="/"
                          >
                            Multi Page
                          </a>
                        </div>
                      </div>
                    </div>
                    <div className="homemenu-content text-center">
                      <h4 className="homemenu-title">
                        <a href="/">Digital Studio</a>
                      </h4>
                    </div>
                  </div>
                  <div className="col homemenu">
                    <div className="homemenu-thumb tw-mb-4">
                      <img src="/assets/images/thumbs/home3.jpg" alt="home-three" />
                      <div className="homemenu-btn w-100">
                        <div className="tw-mb-2">
                          <a
                            className="bg-main-two-600 text-white fw-semibold tw-py-3 tw-text-sm d-inline-block hover-bg-white hover-text-heading menu-btn show-1"
                            href="/"
                          >
                            Multi Page
                          </a>
                        </div>
                      </div>
                    </div>
                    <div className="homemenu-content text-center">
                      <h4 className="homemenu-title">
                        <a href="/">Personal Portfolio</a>
                      </h4>
                    </div>
                  </div>
                  <div className="col homemenu">
                    <div className="homemenu-thumb tw-mb-4">
                      <img
                        src="/assets/images/thumbs/coming-soon-img.png"
                        alt="coming-soon"
                      />
                    </div>
                    <div className="homemenu-content text-center">
                      <h4 className="homemenu-title">
                        <a href="#">Coming Soon</a>
                      </h4>
                    </div>
                  </div>
                </div>
              </div>
            </li>
            <li>
              <a href="/#about">About Us</a>
            </li>
            <li className="has-dropdown">
              <a href="/#services">Services</a>
              <ul className="submenu tw-submenu">
                <li>
                  <a href="/#services">Our Service</a>
                </li>
                <li>
                  <a href="/#services">Service Details</a>
                </li>
              </ul>
            </li>
            <li className="has-dropdown">
              <a href="#">Pages</a>
              <ul className="submenu tw-submenu">
                <li>
                  <a href="/#about">About Us</a>
                </li>
                <li>
                  <a href="#">Our Team</a>
                </li>
                <li>
                  <a href="/#testimonials">Testimonials</a>
                </li>
                <li>
                  <a href="#">Pricing</a>
                </li>
                <li>
                  <a href="/#portfolio">Portfolio One</a>
                </li>
                <li>
                  <a href="/#portfolio">Portfolio Two</a>
                </li>
                <li>
                  <a href="/#portfolio">Portfolio Theee</a>
                </li>
                <li>
                  <a href="/#portfolio">Portfolio Four</a>
                </li>
                <li>
                  <a href="/#portfolio">Portfolio Details</a>
                </li>
                <li>
                  <a href="#">Our Faq</a>
                </li>
                <li>
                  <a href="#">Error</a>
                </li>
              </ul>
            </li>
            <li className="has-dropdown">
              <a href="/blog">Blog</a>
              <ul className="submenu tw-submenu">
                <li>
                  <a href="/blog">All Articles</a>
                </li>
                <li>
                  <a href="/blog/building-scalable-nextjs-apps-without-over-engineering">
                    Featured Article
                  </a>
                </li>
              </ul>
            </li>
            <li>
              <a href="/#contact">Contact</a>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
