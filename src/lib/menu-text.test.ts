import { describe, expect, it } from "vitest"
import { menuHelp, menuText } from "./menu-text"

describe("menuText", () => {
  it("writes the menu's capitals as sentences, keeping names and numbers", () => {
    expect(menuText("TEXTURE QUALITY")).toBe("Texture quality")
    expect(menuText("LESS VIDEO MEMORY, BLURRIER UP CLOSE. HIGH: TEXTURES OF")).toBe("Less video memory, blurrier up close. High: textures of")
    expect(menuText("ВЫКЛЮЧИТЕ ТРАССИРОВКУ В F1 ИЛИ ВЫБЕРИТЕ РЕЖИМ DLSS НИЖЕ")).toBe("Выключите трассировку в F1 или выберите режим DLSS ниже")
    expect(menuText("ОСВОБОДИТЕ ~30 ГБ ПОД ПОДКАЧКУ")).toBe("Освободите ~30 ГБ под подкачку")
    expect(menuText("4096+ AT A QUARTER")).toBe("4096+ at a quarter")
    expect(menuText("КРЕСТОВИНА — ВЫБОР  A/КРЕСТ, ENTER — ВЫБРАТЬ")).toBe("Крестовина — выбор  A/крест, enter — выбрать")
  })

  it("joins the help lines split at 60 columns", () => {
    expect(menuHelp(["ВКЛ.: ПАМЯТЬ, ОТОБРАЖЁННАЯ ИГРОЙ ДВАЖДЫ,", " ХРАНИТСЯ КОПИЯМИ."])).toBe("Вкл.: память, отображённая игрой дважды, хранится копиями.")
  })
})
