/**
 * Pin Hung Chiang | November 29, 2026
 * This layout provides shared navigation and company contact information.
 * It receives the current page as its child content.
 * It places that content between the site header and footer.
 * It outputs an English document with a keyboard-accessible skip link.
 */
import "./style.css";

export const metadata = { title: "Film catalogue | IMR", description: "The Internet Movies Rental Company film catalogue." };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {/* Static navigation links target sections available on the catalogue page. */}
        <header><nav aria-label="Main navigation">
          <a className="brand" href="/" aria-label="IMR home">IMR<span>■</span></a>
          <div className="links"><a href="/#catalogue">Catalogue</a><a href="/#contact">Contact</a><a href="/login">Admin login</a></div>
        </nav></header>
        {children}
        <footer id="contact"><div className="foot">
          <strong>Internet Movies Rental Company</strong>
          <a href="mailto:catalogue@imr.example">catalogue@imr.example</a>
        </div></footer>
      </body>
    </html>
  );
}
