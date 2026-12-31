# bVaultX.com

**Licence: [Open BSV License version 4](LICENSE)**, © The Bitcoin Corporation Ltd. (GitHub labels it "Other" because it is not on GitHub's standard licence list.)

The website for **bVaultX**, bvaultx.com: lock it, keep it, pass it on. Part of the bWalletX family, by The Bitcoin Corporation Ltd (company no. 16735102).

Live at https://bvaultx.com. Deploys from `main` on Vercel.

## The connector

This site loads its own copy of the bWalletX connector, checked by hash, and allows scripts from no other address. Updates come as a pull request.

- File: `vendor/bwalletx-connect/connect-0.9.9-2026-12-31.js`
- Version: 0.9.9, exactly as served by `https://connect.bwalletx.com/v0.9/connect.js` on 31 December 2026
- SHA-256: `2042256a2dc700b1086f71421e8db81321b291b8683d774cc3133198f8bfc14c`
