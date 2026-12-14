# 凡心八字排盘 · Android WebView 工程

把单文件网页 `八字排盘.html` 放进 `app/src/main/assets/index.html`，用 WebView 离线加载，并额外做了：

- 手机竖屏自适应：四柱始终保持一排四列，文字自动换行不互相挤压；支持双指缩放
- 案例 / 规则 / AI 配置的原生文件持久化（应用私有目录，不依赖 WebView 的 localStorage）
- 导出 JSON 到手机「下载」目录（Android 10+）
- 导入备份文件（系统文件选择器）
- AI 联网调用（已声明 INTERNET 权限；允许 http 明文，便于接本地模型）

## 目录

```
bazi-android/
├── app/
│   ├── build.gradle
│   └── src/main/
│       ├── AndroidManifest.xml
│       ├── assets/index.html          # 由 bazi-src/build.sh 自动同步
│       ├── java/com/fanxin/bazi/MainActivity.java
│       └── res/values/strings.xml + mipmap-*/ic_launcher.png
├── build.gradle
├── settings.gradle
├── gradle.properties
├── gradlew / gradlew.bat / gradle/wrapper/
└── README.md
```

## 构建 APK

### 方式一：Android Studio（推荐）

1. 用 Android Studio 打开 `bazi-android` 目录
2. 等待 Gradle Sync（首次会联网下载依赖）
3. 菜单 **Build → Build App Bundle(s) / APK(s) → Build APK(s)**
4. 产物在 `app/build/outputs/apk/debug/app-debug.apk`
5. 把 APK 传到手机安装（需要允许安装未知来源应用）

### 方式二：命令行（本机要有 JDK 17+ 和 Android SDK）

1. 配置 SDK 路径：Android Studio 打开工程会自动生成 `local.properties`；也可以手动新建，内容如 `sdk.dir=/Users/你/Android/Sdk`
2. 执行：

```bash
cd bazi-android
./gradlew assembleDebug
```

3. APK 输出：`app/build/outputs/apk/debug/app-debug.apk`

> 版本配置：AGP 9.4.1 / Gradle 9.8.2 / compileSdk 37 / targetSdk 34 / minSdk 26（targetSdk 34 是为了避免 Android 15+ 强制 edge-to-edge 把网页顶进状态栏）。若 Android Studio 提示依赖变化，按提示更新即可。

## 数据保存在哪

- **自动持久化（主要）**：网页调用 `BaziNative.saveData(key, json)`，Android 端写入应用私有目录 `files/bazi_cases.json`、`files/bazi_custom_rules.json`、`files/bazi_ai_config.json`；下次打开优先用 `BaziNative.loadData(key)` 读回。只有卸载 App 或清除应用数据才会丢失。
- **兼容兜底**：同时写入 localStorage / sessionStorage / window.name，即使没有原生桥也能用网页版。
- **导出**：案例页、系统规则页的「导出」按钮；Android 10+ 写入系统「下载」目录（如 `Download/bazi-cases.json`），旧版本写入应用文档目录。
- **导入**：点击「导入」会打开系统文件选择器，选之前导出的 JSON 即可恢复。
