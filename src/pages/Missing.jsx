import { Link } from 'react-router';

export default function Missing({ repo }) {
  return (
    <div className="hero small">
      <title>{repo ? `${repo}: not on the list` : 'Page not found'}</title>
      <meta name="robots" content="noindex" />
      <div className="wide">
        <div>
          <h1>{repo ?? 'No page here'}</h1>
          <p>{repo ? 'This project isn’t on the list yet. That says nothing about whether its proofs pass.' : 'Check the address, or find a project by its GitHub name.'}</p>
          <p><Link to="/">See all projects</Link></p>
        </div>
      </div>
    </div>
  );
}
