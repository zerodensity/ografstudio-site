import type {ReactNode} from 'react';
import {HomePage} from './index';

/**
 * The homepage with the reel that has the Studio 0.50 slide, to look at before the release is announced.
 * Nothing links here, it asks not to be listed and the sitemap leaves it out. It goes on release day, when
 * the homepage plays that reel itself: see carousel/README.md.
 */
export default function Preview(): ReactNode {
  return <HomePage reel="preview" />;
}
