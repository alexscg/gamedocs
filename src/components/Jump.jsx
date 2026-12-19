import React from 'react';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
export default function Jump({id}){
 useBrokenLinks().collectAnchor(id);
 return <span className="jump" id={id}/>;
}
