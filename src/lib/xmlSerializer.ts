import type { FeedMeta, GmailFilter } from './types';
import { CONDITION_KEYS, ACTION_KEYS } from './constants';

const ATOM_NS = 'http://www.w3.org/2005/Atom';
const APPS_NS = 'http://schemas.google.com/apps/2006';

export function serializeToGmailXml(feedMeta: FeedMeta, filters: GmailFilter[]): string {
  const doc = document.implementation.createDocument(ATOM_NS, 'feed', null);
  const feed = doc.documentElement;
  feed.setAttribute('xmlns:apps', APPS_NS);

  const addTextElement = (parent: Element, localName: string, text: string, ns = ATOM_NS) => {
    const el = doc.createElementNS(ns, localName);
    el.textContent = text;
    parent.appendChild(el);
  };

  addTextElement(feed, 'title', feedMeta.title);

  const compositeId = buildCompositeId(feedMeta, filters);
  addTextElement(feed, 'id', compositeId);
  addTextElement(feed, 'updated', feedMeta.updated);

  const author = doc.createElementNS(ATOM_NS, 'author');
  addTextElement(author, 'name', feedMeta.authorName);
  addTextElement(author, 'email', feedMeta.authorEmail);
  feed.appendChild(author);

  for (const filter of filters) {
    const entry = doc.createElementNS(ATOM_NS, 'entry');

    const category = doc.createElementNS(ATOM_NS, 'category');
    category.setAttribute('term', 'filter');
    entry.appendChild(category);

    addTextElement(entry, 'title', 'Mail Filter');
    addTextElement(entry, 'id', filter.originalId ?? `tag:mail.google.com,2008:filter:${crypto.randomUUID()}`);
    addTextElement(entry, 'updated', filter.updated || feedMeta.updated);

    const content = doc.createElementNS(ATOM_NS, 'content');
    entry.appendChild(content);

    const addProperty = (name: string, value: string) => {
      const prop = doc.createElementNS(APPS_NS, 'apps:property');
      prop.setAttribute('name', name);
      prop.setAttribute('value', value);
      entry.appendChild(prop);
    };

    for (const key of CONDITION_KEYS) {
      const value = (filter.conditions as Record<string, string | undefined>)[key];
      if (value !== undefined) {
        addProperty(key, value);
      }
    }

    for (const key of ACTION_KEYS) {
      const value = (filter.actions as Record<string, string | undefined>)[key];
      if (value !== undefined) {
        addProperty(key, value);
      }
    }

    feed.appendChild(entry);
  }

  const serializer = new XMLSerializer();
  const xmlStr = serializer.serializeToString(doc);
  return `<?xml version='1.0' encoding='UTF-8'?>\n${xmlStr}`;
}

function buildCompositeId(feedMeta: FeedMeta, filters: GmailFilter[]): string {
  const filterIdParts = filters
    .map(f => {
      if (!f.originalId) return null;
      const match = f.originalId.match(/filter:(.+)$/);
      return match ? match[1] : null;
    })
    .filter(Boolean);

  if (filterIdParts.length === 0) return feedMeta.id;

  return `tag:mail.google.com,2008:filters:${filterIdParts.join(',')}`;
}
