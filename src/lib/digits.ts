import { useEffect } from 'react'

const ARABIC_INDIC = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']
const LATIN_DIGIT = /[0-9]/g

/** يحوّل أي رقم مكتوب بالأرقام اللاتينية إلى الأرقام العربية الهندية المستخدمة في الأسعار. */
export function toArabicDigits(value: string | number): string {
  return String(value).replace(LATIN_DIGIT, (digit) => ARABIC_INDIC[Number(digit)])
}

const SKIP_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'OPTION', 'SCRIPT', 'STYLE', 'CODE', 'PRE'])

function shouldSkip(node: Node): boolean {
  const parent = node.parentElement
  if (!parent) return true
  if (SKIP_TAGS.has(parent.tagName)) return true
  if (parent.isContentEditable) return true
  return parent.closest('[data-latin-digits]') !== null
}

function convertNode(node: Node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.nodeValue
    if (!text || !LATIN_DIGIT.test(text)) return
    LATIN_DIGIT.lastIndex = 0
    if (shouldSkip(node)) return
    node.nodeValue = toArabicDigits(text)
    return
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return
  const el = node as Element
  if (SKIP_TAGS.has(el.tagName) || el.hasAttribute('data-latin-digits')) return
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const texts: Text[] = []
  let current = walker.nextNode()
  while (current) {
    texts.push(current as Text)
    current = walker.nextNode()
  }
  texts.forEach(convertNode)
}

/**
 * يوحد شكل الأرقام في كل الواجهة: أي رقم لاتيني يظهر في النص يتحول لأرقام عربية هندية
 * (٩٥ بدل 95) حتى يتطابق مع الأسعار والتواريخ. حقول الإدخال لا تتأثر.
 */
export function useArabicDigits() {
  useEffect(() => {
    convertNode(document.body)
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'characterData' && mutation.target) {
          convertNode(mutation.target)
        }
        mutation.addedNodes.forEach((added) => convertNode(added))
      }
    })
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    })
    return () => observer.disconnect()
  }, [])
}
