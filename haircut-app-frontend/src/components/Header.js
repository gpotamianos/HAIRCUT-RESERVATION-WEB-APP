import logo from '../images/logo.jpg';

function Header() {
  return (
    <header className="bg-dark text-light fixed-top d-flex align-items-center justify-content-between px-3" style={{ height: '60px' }}>
      <div className="d-flex align-items-center">
        <img
          src={logo}
          alt="Barber"
          style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
        />
        <span className="ms-2 fs-5 fw-bold">Kitsios barber</span>
      </div>
      <div>
        <a
          href="https://www.instagram.com/fade.shave/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-light text-decoration-none fw-semibold"
        >
          Instagram
        </a>
      </div>
    </header>
  );
}

export default Header;