package database

import (
	"astroolog/backend/internal/config"
	"astroolog/backend/internal/models"
	"encoding/json"
	"os"
	"strings"
	"testing"
)

// The migration and the bootstrap seed must describe the same current copy.
func TestSEOCopyMatchesSeed(t *testing.T) {
	var changes []seoCopy
	if err := json.Unmarshal(seoCopyJSON, &changes); err != nil {
		t.Fatal(err)
	}
	current := map[string]string{}
	data := CMSDefinitions()
	for _, p := range data.Pages {
		for _, tr := range p.Translations {
			current["page"+p.Key+tr.Language+"meta_title"] = tr.MetaTitle
			current["page"+p.Key+tr.Language+"meta_description"] = tr.MetaDescription
		}
	}
	for _, d := range data.Directions {
		for _, tr := range d.Translations {
			current["direction"+d.Slug+tr.Language+"seo_title"] = tr.SEOTitle
		}
	}
	for _, c := range changes {
		if c.Old == "" || c.New == "" || current[c.Kind+c.Key+c.Language+c.Field] != c.New {
			t.Errorf("seed differs from migration: %s %s %s", c.Key, c.Language, c.Field)
		}
	}
}

func TestLatinName(t *testing.T) {
	for in, want := range map[string]string{
		"analīzi kopā ar Елена Захарова.":   "analīzi kopā ar Jelenu Zaharovu.",
		"konsultācijām pie Елена Захарова":  "konsultācijām pie Jelenas Zaharovas",
		"Esmu Елена Захарова":               "Esmu Jelena Zaharova",
		"Es esmu Елена.":                    "Es esmu Jelena.",
		"Esmu Jeļena Zaharova, sertificēta": "Esmu Jelena Zaharova, sertificēta",
		"Ļoti iesaku Елена tiem":            "Ļoti iesaku Jelenu tiem",
	} {
		if got := latinName["lv"].Replace(in); got != want {
			t.Errorf("got %q, want %q", got, want)
		}
	}
}

// Published privacy texts and the bundled documents must agree about fonts.
func TestLegalTextsUseSelfHostedFonts(t *testing.T) {
	if strings.Contains(string(legalSeed), "Google Fonts") {
		t.Error("legal seed still mentions Google Fonts")
	}
	if got := selfHostedFonts.Replace("Сайт использует Google Fonts для загрузки шрифтов. При обращении через WhatsApp"); got != "При обращении через WhatsApp" {
		t.Errorf("got %q", got)
	}
}

func TestSEOMigrationUpgradesOldCopyAndPreservesEdits(t *testing.T) {
	name := os.Getenv("TEST_DB_NAME")
	if name == "" {
		t.Skip("isolated TEST_DB_NAME required")
	}
	if !strings.HasSuffix(name, "_test") {
		t.Fatal("isolated database only")
	}
	cfg, err := config.Load()
	if err != nil {
		t.Fatal(err)
	}
	cfg.DBName = name
	db := Connect(cfg)
	if err = Migrate(db); err != nil {
		t.Fatal(err)
	}
	tx := db.Begin()
	defer tx.Rollback()
	find := func(key, language string) (tr models.PageTranslation) {
		if e := tx.Where("page_id=(SELECT id FROM pages WHERE key=?) AND language=?", key, language).First(&tr).Error; e != nil {
			t.Fatal(e)
		}
		return
	}
	home, about := find("home", "ru"), find("about", "ru")
	want := home.MetaTitle
	tx.Model(&home).Update("meta_title", "Нумеролог и женский коуч")
	tx.Model(&about).Update("meta_title", "Заголовок администратора")
	var layout models.PageSectionTranslation
	if err = tx.Where("page_section_id=(SELECT id FROM page_sections WHERE section_key=?) AND language=?", "global.layout", "lv").First(&layout).Error; err != nil {
		t.Fatal(err)
	}
	layout.Fields["siteLayout.homeLabel"] = "Елена Захарова — sākumlapa"
	layout.Fields["siteLayout.monogramFirst"] = "Е"
	tx.Model(&layout).Update("fields", layout.Fields)
	tx.Delete(&models.CatalogRevision{}, "id=?", "seo-copy-20261224-v1")
	if err = migrateSEO(tx); err != nil {
		t.Fatal(err)
	}
	if got := find("home", "ru").MetaTitle; got != want {
		t.Errorf("bootstrap title not upgraded: %q", got)
	}
	if got := find("about", "ru").MetaTitle; got != "Заголовок администратора" {
		t.Errorf("edited title overwritten: %q", got)
	}
	var fresh models.PageSectionTranslation
	tx.First(&fresh, layout.ID)
	if fresh.Fields["siteLayout.homeLabel"] != "Jelena Zaharova — sākumlapa" || fresh.Fields["siteLayout.monogramFirst"] != "J" {
		t.Errorf("LV name not updated: %v", fresh.Fields)
	}
}
