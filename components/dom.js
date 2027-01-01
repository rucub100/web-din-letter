// @ts-check

export const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * @typedef {{
 *   id?: string,
 *   className?: string,
 *   text?: string,
 *   hidden?: boolean,
 *   value?: string,
 *   dataset?: Record<string, string | undefined>,
 *   attrs?: Record<string, string | number | boolean | undefined>,
 *   style?: Record<string, string | undefined>,
 *   on?: Record<string, EventListener>,
 * }} ElProps
 */

/** @typedef {Node | string | null | undefined | false} DomChild */

/**
 * Creates an HTML element with declarative properties, attributes, listeners, and children.
 *
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag
 * @param {ElProps | null} [props]
 * @param {...DomChild} children
 * @returns {HTMLElementTagNameMap[K]}
 */
export function el(tag, props, ...children) {
  const node = document.createElement(tag);
  if (props) {
    if (props.id !== undefined) node.id = props.id;
    if (props.className !== undefined) node.className = props.className;
    if (props.text !== undefined) node.textContent = props.text;
    if (props.hidden !== undefined) node.hidden = props.hidden;
    if (props.value !== undefined && "value" in node) node.value = props.value;
    if (props.dataset) {
      for (const [k, v] of Object.entries(props.dataset)) {
        if (v !== undefined) node.dataset[k] = v;
      }
    }
    if (props.attrs) {
      for (const [k, v] of Object.entries(props.attrs)) {
        if (typeof v === "boolean") node.toggleAttribute(k, v);
        else if (v !== undefined) node.setAttribute(k, String(v));
      }
    }
    if (props.style) setCssProps(node, props.style);
    if (props.on) {
      for (const [type, listener] of Object.entries(props.on)) {
        node.addEventListener(type, listener);
      }
    }
  }
  for (const child of children) {
    if (child) node.append(child);
  }
  return node;
}

/**
 * Creates an SVG element with attributes and optional child nodes.
 *
 * @template {keyof SVGElementTagNameMap} K
 * @param {K} tag
 * @param {Record<string, string | number | undefined>} [attrs]
 * @param {...(Node | null | undefined | false)} children
 * @returns {SVGElementTagNameMap[K]}
 */
export function svgEl(tag, attrs, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined) node.setAttribute(k, String(v));
    }
  }
  for (const child of children) {
    if (child) node.append(child);
  }
  return node;
}

/**
 * Applies CSS properties (both standard kebab-case and `--custom` properties).
 *
 * @param {HTMLElement} node
 * @param {Record<string, string | undefined>} styles
 */
export function setCssProps(node, styles) {
  for (const [k, v] of Object.entries(styles)) {
    if (v !== undefined) node.style.setProperty(k, v);
  }
}

/**
 * Idempotently registers a Light-DOM custom element.
 *
 * @param {string} tagName
 * @param {CustomElementConstructor} ctor
 */
export function defineElement(tagName, ctor) {
  if (!customElements.get(tagName)) {
    customElements.define(tagName, ctor);
  }
}
