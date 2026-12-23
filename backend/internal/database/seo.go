package database

import (
	"astroolog/backend/internal/models"
	_ "embed"
	"encoding/json"
	"fmt"
	"gorm.io/gorm"
	"strings"
)

// Previous bootstrap SEO copy and its replacement.
//
//go:embed seo_20261224.json
var seoCopyJSON []byte

type seoCopy struct {
	Kind     string `json:"kind"`
	Key      string `json:"key"`
	Language string `json:"language"`
	Field    string `json:"field"`
	Old      string `json:"old"`
	New      string `json:"new"`
}

// Longer, inflected phrases come first: the replacer prefers earlier arguments.
// The last pairs are spellings entered through the admin panel.
var latinName = map[string]*strings.Replacer{
	"lv": strings.NewReplacer(
		"kopā ar Елена Захарова", "kopā ar Jelenu Zaharovu",
		"pie Елена Захарова", "pie Jelenas Zaharovas",
		"veidots Елена Захарова", "veidots Jelenas Zaharovas",
		"pie Елена", "pie Jelenas", "iesaku Елена", "iesaku Jelenu",
		"ЕЛЕНА ЗАХАРОВА", "JELENA ZAHAROVA", "Елена Захарова", "Jelena Zaharova", "Елена", "Jelena",
		"Jeļena Zaharova", "Jelena Zaharova"),
	"en": strings.NewReplacer("ЕЛЕНА ЗАХАРОВА", "JELENA ZAHAROVA", "Елена Захарова", "Jelena Zaharova", "Елена", "Jelena",
		"Jeļena Zaharova", "Jelena Zaharova", "Elena Zakharova", "Jelena Zaharova"),
}

// Fonts are now self-hosted, so the published privacy texts must no longer mention Google Fonts.
var selfHostedFonts = strings.NewReplacer(
	"Сайт использует Google Fonts для загрузки шрифтов. При обращении",
	"При обращении",
	"Шрифты загружаются с Google Fonts: браузер обращается к fonts.googleapis.com и fonts.gstatic.com и передаёт технические данные соединения, включая IP-адрес. Это внешние запросы, а не аналитическая интеграция сайта.",
	"Шрифты загружаются с этого же сайта, без обращения к сторонним сервисам.",
	"Vietne izmanto Google Fonts fontu ielādei. Sazinoties",
	"Sazinoties",
	"Fonti tiek ielādēti no Google Fonts: pārlūks sazinās ar fonts.googleapis.com un fonts.gstatic.com un nosūta savienojuma tehniskos datus, tostarp IP adresi. Tie ir ārēji pieprasījumi, nevis vietnes analītikas integrācija.",
	"Fonti tiek ielādēti no šīs pašas vietnes, neizmantojot trešo pušu pakalpojumus.",
	"The website uses Google Fonts to load fonts. When you contact",
	"When you contact",
	"Fonts are loaded from Google Fonts: your browser contacts fonts.googleapis.com and fonts.gstatic.com and sends technical connection information, including your IP address. These are external requests, not a website analytics integration.",
	"Fonts are loaded from this website, without contacting third-party services.",
)

// Replaces only untouched bootstrap titles/descriptions, so SEO copy edited in the
// admin panel survives. The expert's name becomes Latin in LV/EN content; RU is unchanged.
func migrateSEO(db *gorm.DB) error {
	return db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Exec("SELECT pg_advisory_xact_lock(20260915)").Error; err != nil {
			return err
		}
		const revision = "seo-copy-20261224-v1"
		var count int64
		if err := tx.Model(&models.CatalogRevision{}).Where("id=?", revision).Count(&count).Error; err != nil {
			return err
		}
		if count > 0 {
			return nil
		}
		var changes []seoCopy
		if err := json.Unmarshal(seoCopyJSON, &changes); err != nil {
			return err
		}
		for _, c := range changes {
			var query *gorm.DB
			switch {
			case c.Kind == "page" && (c.Field == "meta_title" || c.Field == "meta_description"):
				query = tx.Model(&models.PageTranslation{}).Where("page_id=(SELECT id FROM pages WHERE key=?)", c.Key)
			case c.Kind == "direction" && c.Field == "seo_title":
				query = tx.Model(&models.DirectionTranslation{}).Where("direction_id=(SELECT id FROM directions WHERE slug=?)", c.Key)
			default:
				return fmt.Errorf("unknown SEO field %s.%s", c.Kind, c.Field)
			}
			if err := query.Where("language=? AND "+c.Field+"=?", c.Language, c.Old).Update(c.Field, c.New).Error; err != nil {
				return err
			}
		}
		for language, replacer := range latinName {
			for table, columns := range map[string][]string{
				"page_translations":      {"title", "meta_title", "meta_description"},
				"direction_translations": {"eyebrow", "title", "short_description", "lead", "context", "format_note", "insights", "questions", "process", "seo_title", "seo_description", "alt"},
				"review_translations":    {"short_text", "full_text"},
			} {
				for _, column := range columns {
					var rows []struct {
						ID    uint
						Value string
					}
					if err := tx.Table(table).Select("id, "+column+" AS value").Where("language=? AND ("+column+" LIKE ? OR "+column+" LIKE ? OR "+column+" LIKE ? OR "+column+" LIKE ?)", language, "%Елена%", "%ЕЛЕНА%", "%Jeļena%", "%Elena Zakharova%").Scan(&rows).Error; err != nil {
						return err
					}
					for _, row := range rows {
						if err := tx.Table(table).Where("id=?", row.ID).Update(column, replacer.Replace(row.Value)).Error; err != nil {
							return err
						}
					}
				}
			}
			var sections []models.PageSectionTranslation
			if err := tx.Where("language=?", language).Find(&sections).Error; err != nil {
				return err
			}
			for _, section := range sections {
				changed := false
				for key, value := range section.Fields {
					text, ok := value.(string)
					if !ok {
						continue
					}
					next := replacer.Replace(text)
					if key == "siteLayout.monogramFirst" && text == "Е" {
						next = "J"
					}
					if key == "siteLayout.monogramSecond" && text == "З" {
						next = "Z"
					}
					if next != text {
						section.Fields[key] = next
						changed = true
					}
				}
				if changed {
					if err := tx.Model(&models.PageSectionTranslation{}).Where("id=?", section.ID).Update("fields", section.Fields).Error; err != nil {
						return err
					}
				}
			}
		}
		var legal []models.PageSectionTranslation
		if err := tx.Where("page_section_id IN (SELECT id FROM page_sections WHERE section_key IN ?)", []string{"legal.privacy.section5", "legal.cookies.section5"}).Find(&legal).Error; err != nil {
			return err
		}
		for _, section := range legal {
			for key, value := range section.Fields {
				if text, ok := value.(string); ok {
					section.Fields[key] = selfHostedFonts.Replace(text)
				}
			}
			if err := tx.Model(&models.PageSectionTranslation{}).Where("id=?", section.ID).Update("fields", section.Fields).Error; err != nil {
				return err
			}
		}
		return tx.Create(&models.CatalogRevision{ID: revision}).Error
	})
}
