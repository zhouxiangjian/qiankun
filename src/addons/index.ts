/**
 * @author Kuitos
 * @since 2020-03-02
 */

import type { FrameworkLifeCycles, ObjectType } from '../interfaces';
import { mergeLifecycles } from '../utils';
import getEngineFlagAddon from './engineFlag';
import getRuntimePublicPathAddOn from './runtimePublicPath';

export default function getAddOns<T extends ObjectType>(global: Window, publicPath: string): FrameworkLifeCycles<T> {
  return mergeLifecycles(getEngineFlagAddon(global), getRuntimePublicPathAddOn(global, publicPath));
}
