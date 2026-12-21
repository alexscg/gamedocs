import React from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {Compass, GitCommitHorizontal} from 'lucide-react';

export default function Footer() {
  const {siteConfig} = useDocusaurusContext();
  const build = siteConfig.customFields.buildInfo;

  return (
    <footer className="rb-footer">
      <div className="home-width">
        <div className="rb-footer-brand">
          <Compass size={17} aria-hidden="true"/> Rimebridge
          <span aria-hidden="true">/</span> Game design
        </div>
        <small className="rb-build" aria-label="Website version">
          <span>{build.release}</span>
          <span aria-hidden="true">·</span>
          {build.runUrl ? (
            <>
              <a href={build.runUrl} title="Open this GitHub Actions run">{build.label}</a>
              <a className="rb-commit" href={build.commitUrl} aria-label={'View commit ' + build.shortSha}>
                <GitCommitHorizontal size={16} aria-hidden="true"/>{build.shortSha}
              </a>
            </>
          ) : <span>{build.label}</span>}
        </small>
        <nav aria-label="More resources">
          <Link to="/docs/about/">About</Link>
          <Link to="/docs/roadmap/">Design log</Link>
          <Link to="/docs/history/">History</Link>
        </nav>
      </div>
    </footer>
  );
}
