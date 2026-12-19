import React from 'react';
import MDXComponents from '@theme-original/MDXComponents';

// Keep wide recipe tables horizontally scrollable without moving the whole page.
function Table(props) {
  return <div tabIndex={0} className="table-scroll" role="region" aria-label="Data table">
    <table {...props} />
  </div>;
}
export default {...MDXComponents, table: Table};
