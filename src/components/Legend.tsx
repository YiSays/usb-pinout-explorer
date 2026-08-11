import { pinCategoryMeta } from '../data/categories'
import type { Language } from '../i18n'
import { getCategoryLabel } from '../i18n'

export function Legend({ language }: { language: Language }) {
  return (
    <div className="legend" aria-label={language === 'zh' ? '引脚类别图例' : 'Pin category legend'}>
      {(Object.keys(pinCategoryMeta) as Array<keyof typeof pinCategoryMeta>).map((category) => (
        <span className="legend-item" key={category}>
          <i style={{ backgroundColor: pinCategoryMeta[category].color }} />
          {getCategoryLabel(category, language) ?? pinCategoryMeta[category].label}
        </span>
      ))}
    </div>
  )
}
