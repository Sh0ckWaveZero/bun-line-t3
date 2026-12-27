import { Loader2 } from "lucide-react";
import { useUserSettings } from "../hooks/useUserSettings";
import { SettingsSection } from "../components/SettingsSection";
import { SettingsToggle } from "../components/SettingsToggle";
import { BitkubConnectionSettings } from "../components/BitkubConnectionSettings";

export function SettingsPage() {
  const { settings, loading, saving, error, updateSetting } = useUserSettings();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" />
          <p className="text-muted-foreground text-sm">
            กำลังโหลดการตั้งค่า...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-6 sm:py-8">
      {/* Header */}
      <h1 className="text-foreground mb-6 text-2xl font-semibold">ตั้งค่า</h1>

      {/* Error banner */}
      {error && (
        <div className="border-destructive/30 bg-destructive/10 text-destructive mb-4 rounded-lg border px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Saving indicator */}
      {saving && (
        <div className="border-primary/30 bg-primary/10 text-primary mb-4 flex items-center gap-2 rounded-lg border px-4 py-2 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" />
          กำลังบันทึก...
        </div>
      )}

      <div className="space-y-5">
        <BitkubConnectionSettings />

        {/* ===== ความเป็นส่วนตัว — ซ่อนจำนวนเงิน ===== */}
        <SettingsSection
          title="ความเป็นส่วนตัว"
          description="จำนวนเงินจะแสดงเป็น •••••• ในช่องทางที่เปิดไว้"
        >
          <SettingsToggle
            id="hide-amounts-line-personal"
            label="ซ่อนจำนวนเงินใน LINE (แชทส่วนตัว)"
            checked={settings.hideAmountsLinePersonal}
            onCheckedChange={(checked) =>
              updateSetting("hideAmountsLinePersonal", checked)
            }
            disabled={saving}
          />
          <SettingsToggle
            id="hide-amounts-line-group"
            label="ซ่อนจำนวนเงินใน LINE (กลุ่ม)"
            checked={settings.hideAmountsLineGroup}
            onCheckedChange={(checked) =>
              updateSetting("hideAmountsLineGroup", checked)
            }
            disabled={saving}
          />
          <SettingsToggle
            id="hide-amounts-web"
            label="ซ่อนจำนวนเงินบนเว็บ"
            checked={settings.hideAmountsWeb}
            onCheckedChange={(checked) =>
              updateSetting("hideAmountsWeb", checked)
            }
            disabled={saving}
          />
        </SettingsSection>

        {/* ===== การแจ้งเตือน ===== */}
        <SettingsSection title="การแจ้งเตือนผ่าน LINE">
          <SettingsToggle
            id="enable-checkin-reminders"
            label="แจ้งเตือนเข้างาน (8:00 น.)"
            checked={settings.enableCheckInReminders}
            onCheckedChange={(checked) =>
              updateSetting("enableCheckInReminders", checked)
            }
            disabled={saving}
          />
          <SettingsToggle
            id="enable-checkout-reminders"
            label="แจ้งเตือนเลิกงาน (ก่อนครบและเมื่อครบ 9 ชั่วโมง)"
            checked={settings.enableCheckOutReminders}
            onCheckedChange={(checked) =>
              updateSetting("enableCheckOutReminders", checked)
            }
            disabled={saving}
          />
          <SettingsToggle
            id="enable-holiday-notifications"
            label="แจ้งเตือนวันหยุดราชการ"
            checked={settings.enableHolidayNotifications}
            onCheckedChange={(checked) =>
              updateSetting("enableHolidayNotifications", checked)
            }
            disabled={saving}
          />
        </SettingsSection>
      </div>
    </div>
  );
}
