import type { FeedMeta, GmailFilter, FilterConditions, FilterActions } from './types';
import { CONDITION_KEYS, ACTION_KEYS } from './constants';

const ATOM_NS = 'http://www.w3.org/2005/Atom';
const APPS_NS = 'http://schemas.google.com/apps/2006';

const conditionSet = new Set<string>(CONDITION_KEYS);
const actionSet = new Set<string>(ACTION_KEYS);

export interface ParseResult {
  feedMeta: FeedMeta;
  filters: GmailFilter[];
}

export function parseGmailXml(xmlString: string): ParseResult {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString, 'application/xml');

  const parseError = doc.querySelector('parsererror');
  if (parseError) {
    throw new Error(`Invalid XML: ${parseError.textContent}`);
  }

  const feed = doc.documentElement;
  if (feed.localName !== 'feed') {
    throw new Error('Not a valid Gmail filter export: missing <feed> root element');
  }

  const getText = (parent: Element, localName: string, ns = ATOM_NS): string => {
    const el = parent.getElementsByTagNameNS(ns, localName)[0];
    return el?.textContent ?? '';
  };

  const authorEl = feed.getElementsByTagNameNS(ATOM_NS, 'author')[0];

  const feedMeta: FeedMeta = {
    title: getText(feed, 'title'),
    id: getText(feed, 'id'),
    updated: getText(feed, 'updated'),
    authorName: authorEl ? getText(authorEl, 'name') : '',
    authorEmail: authorEl ? getText(authorEl, 'email') : '',
  };

  const entries = feed.getElementsByTagNameNS(ATOM_NS, 'entry');
  const filters: GmailFilter[] = [];

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i]!;
    const originalId = getText(entry, 'id');
    const updated = getText(entry, 'updated');

    const conditions: FilterConditions = {};
    const actions: FilterActions = {};
    const properties = entry.getElementsByTagNameNS(APPS_NS, 'property');

    for (let j = 0; j < properties.length; j++) {
      const prop = properties[j]!;
      const name = prop.getAttribute('name') ?? '';
      const value = prop.getAttribute('value') ?? '';

      if (conditionSet.has(name)) {
        (conditions as Record<string, string>)[name] = value;
      } else if (actionSet.has(name)) {
        (actions as Record<string, string>)[name] = value;
      }
    }

    filters.push({
      id: crypto.randomUUID(),
      originalId,
      updated,
      conditions,
      actions,
    });
  }

  return { feedMeta, filters };
}
