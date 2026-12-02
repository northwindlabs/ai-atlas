import 'server-only';
import raw from '../data/atlas.json';
import type { AtlasData } from './atlas';

export const atlas = raw as unknown as AtlasData;
