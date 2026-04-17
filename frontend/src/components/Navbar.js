import react from 'react';
import { Link, useLocation } from 'react-router-dom';

function Navbar({ appliedCount }) {
  const location = useLocation();//gets ccur url 

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={styles.nav}>
      <div className='container' style={styles.inner}>
        <Link to='/' style={styles.logo}>
          💼 JobPortal  {/*//clicking log goes to home page */}
        </Link>

        <div style={styles.links}>
          <Link to='/' style={{ ...styles.link, ...(isActive('/') ? styles.activeLink : {}) }}>
            Browse Jobs
          </Link>

          <Link to='/post-job' style={{ ...styles.link, ...(isActive('/post-job') ? styles.activeLink : {}) }}>
            Post a JOb
          </Link>
          <Link
            to="/ai"
            style={{
              ...styles.link,
              ...(isActive('/ai') ? styles.activeLink : {})
            }}
          >
            🤖 AI Assistant
          </Link>

          <Link to='/applied' style={{ ...styles.link, ...(isActive('/applied') ? styles.activeLink : {}) }}>
            My Applications
            {/* conditional rendering : only show badge if count >0 */}
            {
              appliedCount > 0 && (
                <span style={styles.badge}>
                  {appliedCount}
                </span>
              )
            }
          </Link>
        </div>
      </div>
    </nav>
  );
}


const styles = {
  nav: {
    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
    color: 'white',
    padding: '0 20px',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 4px 12px rgba(79,70,229,0.3)'
  },
  inner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '64px'
  },
  logo: {
    color: 'white',
    fontSize: '22px',
    fontWeight: '700',
    textDecoration: 'none',
    letterSpacing: '-0.5px'
  },
  links: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center'
  },
  link: {
    color: 'rgba(255,255,255,0.85)',
    textDecoration: 'none',
    padding: '8px 14px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  activeLink: {
    background: 'rgba(255,255,255,0.2)',
    color: 'white'
  },
  badge: {
    background: '#f59e0b',
    color: 'white',
    borderRadius: '12px',
    padding: '2px 8px',
    fontSize: '11px',
    fontWeight: '700'
  }
};

export default Navbar;