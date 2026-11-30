# Insecure Data Storage

A field-service app should restore a technician's display preferences on a replacement phone. Private drafts should stay on the original device, and restoring the app should never sign someone in automatically. Storage design has to protect data while keeping ordinary restore useful.

After this lesson, you should be able to classify an app's files, choose which files can move to another device, and describe a test that checks both privacy and normal restore. Start with [Mobile Security Fundamentals](#/lesson/13-mobile-security/mobile-security-fundamentals) if app sandboxing is new to you.

## Decide what each file is allowed to do

A **sandbox** limits ordinary access by other apps while the app runs. A **backup policy** controls which files may be copied by a supported backup or transfer path. **Encryption at rest** protects stored bytes under particular key and device conditions. Each addresses a different boundary.

| Fictional file | Data | Expected behavior |
|---|---|---|
| `prefs/display.xml` | Display size and theme | May restore through cloud backup and device transfer |
| `files/draft.txt` | Private work in progress | Stays off both restore paths in this product |
| `files/session.cache` | A session hint | Keep the hint non-secret. Require reauthentication after restore |
| Diagnostic logs | Status and errors | Keep useful diagnostics without credentials, personal data, or draft contents |

Preferences, databases and app-private files remain useful when their contents and lifecycle fit the design. Minimize what you retain. Keep raw passwords out of local storage. Treat tokens that can act as a user as credentials, including in error output and analytics. Where local secrets are necessary, choose the platform's appropriate protected storage and review what runs with access to it. Android Keystore can make supported key material non-exportable and constrain key use. A compromised app process may still be able to ask the system to use an accessible key or read plaintext after decryption.

## Review backup and device transfer separately

Android backup rules depend on the OS version, app target and device behavior. Android Developers documents `fullBackupContent` for older backup-rule configurations and `dataExtractionRules` for Android 12 and higher when targeting API 31 or higher. The newer configuration has separate cloud backup and device transfer sections. Some manufacturers may disable cloud backup with `android:allowBackup="false"` while still allowing device-to-device transfer. Review the effective rules and verify both paths on supported devices before treating the setting as evidence.

Keep a test account and synthetic fixtures for verification. Check that a restore leaves the app signed out, private drafts stay absent, and allowed settings still load. A passing cloud restore check says nothing by itself about transfer on the same device. Record app build, OS and device, backup path, expected files, observed files and any untested combination. A clipboard or logging review is separate from that file inventory.

## Try an inventory review

:::challenge Plan a safe restore
Predict which files from the table should be present on a replacement device. If a proposed fix excludes everything, explain which legitimate behavior it breaks. If it protects cloud backup only, explain which test remains open.
:::

Open the [mobile backup policy review](#/practice/mobile-storage) and apply a policy to the synthetic inventory. The checker evaluates each restore path separately, including whether the display preference survives. It models a product rule. Platform behavior still needs release testing on supported devices.

For independent practice, write a short test matrix for a new, sensitive offline attachment. Include cloud restore, device transfer, sign-in state and one legitimate setting. Compare your plan with the expected reasoning below.

<details>
<summary>Check your reasoning</summary>

The attachment is absent from both modeled restore paths. The display preference survives both. The app requires sign-in after restoration. If the device transfer path was never exercised, record it as untested rather than using a cloud result to fill the gap.

</details>

## Key terms

- **App sandbox**: the operating system boundary that keeps each app's private files away from other apps.
- **Backup policy**: the app's rules for which data may leave the device in backups or device transfers.
- **Encryption at rest**: protecting stored data so it is unreadable without the key.
- **Sensitive data inventory**: a list of what an app stores, where, and who may read it.

## References

- [Android Developers: Back up user data with Auto Backup](https://developer.android.com/identity/data/autobackup)
- [Android Developers: Android Keystore system](https://developer.android.com/privacy-and-security/keystore)

Reviewed against the Android documentation on 28 November 2026. This exercise models Android only.

**Next up →** [Mobile Authentication & Biometrics](#/lesson/13-mobile-security/mobile-authentication-biometrics)
