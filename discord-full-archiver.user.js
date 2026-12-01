// ==UserScript==
// @name         Discord Chat Exporter (Channels, Threads & Tupperbox)
// @namespace    http://tampermonkey.net
// @version      4.0
// @description  Discord Export: TXT/MD/HTML/JSON/CSV, ZIP with media, mode, skip bots, Alt+E
// @author       Adam (elonmusk5948)
// @match        https://discord.com/*
// @match        https://*.discord.com/*
// @require      https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js
// @grant        none
// ==/UserScript==

/* global JSZip */

(function () {
    'use strict';

    let isRunning = false;
    let mainBtn = null;
    let modal = null;
    let currentTab = 'settings'; // 'settings' & 'about
    const STRINGS = {
        en: {
            btnExport: 'Export chat', btnStopSave: 'Stop & save', btnCollecting: 'Collecting',
            btnSaving: 'Saving...', btnClickStop: '(click=stop)',
            tabSettings: 'Settings', tabAbout: 'About',
            modalTitle: 'Chat Export', format: 'File format:', formatTxt: 'Plain text (.txt)', formatMd: 'Markdown (.md)',
            formatHtml: 'HTML Web Page (.html)', formatJson: 'JSON Data (.json)', formatCsv: 'CSV Table (.csv)',
            chunk: 'Split into parts (per N posts):', chunkHint: '0 — single file',
            zip: 'Pack into ZIP (downloads attachments)',
            media: 'Media (ZIP only):', dlImages: 'Images', dlVideos: 'Videos', dlAudio: 'Audio/Voice', dlFiles: 'Other Files',
            emoji: 'Custom Emojis:', emojiKeep: 'Keep as is', emojiReadable: 'Readable (:name:)', emojiRemove: 'Remove',
            advSettings: 'Advanced:',
            skipBots: 'Skip Bots', exportReactions: 'Export Reactions',
            reactionsNote: '(Custom server emojis will be saved as text tags)',
            parseMentions: 'Parse Mentions (@User)', keepCode: 'Keep code blocks (```)',
            mode: 'Collection mode:', modeAuto: 'Auto-save (recommended)', modeManual: 'Manual control',
            noScroll: 'Export current view only (no scroll)', startBottom: 'Scroll to bottom before start',
            autoCycles: 'Auto-stop after N empty cycles:', autoCyclesHint: '1 cycle ≈ 2.4 sec.',
            includeTime: 'Save date and time of posts', start: 'Start collection',
            alertNoMsg: 'Messages not found! Open the desired channel, thread, or DM.',
            alertNoScroll: 'Could not find scrollbar.', confirmNoZip: 'Failed to load JSZip. Continue without ZIP?',
            headerTotal: 'Total messages:', headerDate: 'Export date:', headerPart: 'Part', headerOf: 'of', headerPartCount: 'Messages in part:', headerExportChat: 'CHAT EXPORT:',

            // TAB
            aboutTitle: 'About the Developer',
            aboutDesc: 'Hi! I am Adam (discord: elonmusk5948). This open-source extension is designed for the convenient archiving of Discord chats. You can use it to save important conversations, roleplay sessions, data for neural networks, and more, in a variety of accessible formats (TXT, MD, HTML, JSON, CSV). Thank you for downloading and using it! If you have any questions or suggestions, or if you’ve found a bug, just reach out to me on Discord or via the contact details below. The extension is completely free to use. However, if you’d like to support me, I’d be grateful for any donation via my Boosty link below.',
            aboutThanksTitle: 'Special Thanks',
            aboutThanks: 'Thanks to the Discord community and everyone who tested this script!',
            aboutContactsTitle: 'Contacts & Support',
            contactEmail: 'Email', contactBoosty: 'Boosty', contactGithub: 'GitHub'
        },
        ru: {
            btnExport: 'Экспорт чата', btnStopSave: 'Стоп и скачать', btnCollecting: 'Сбор',
            btnSaving: 'Сохраняю...', btnClickStop: '[клик=стоп]',
            tabSettings: 'Настройки', tabAbout: 'Обо мне',
            modalTitle: 'Экспорт чата', format: 'Формат файла:', formatTxt: 'Обычный текст (.txt)', formatMd: 'Markdown (.md)',
            formatHtml: 'HTML страница (.html)', formatJson: 'JSON данные (.json)', formatCsv: 'Таблица CSV (.csv)',
            chunk: 'Разбивать на части (по N постов):', chunkHint: '0 — одним файлом',
            zip: 'Упаковать в ZIP (скачает вложения)',
            media: 'Медиа (только для ZIP):', dlImages: 'Картинки', dlVideos: 'Видео', dlAudio: 'Аудио/Голосовые', dlFiles: 'Файлы',
            emoji: 'Кастомные эмодзи:', emojiKeep: 'Оставить как есть', emojiReadable: 'Читаемый вид (:name:)', emojiRemove: 'Удалить',
            advSettings: 'Дополнительно:',
            skipBots: 'Пропускать ботов', exportReactions: 'Экспорт реакций',
            reactionsNote: '(Кастомные эмодзи сервера будут текстом)',
            parseMentions: 'Парсить упоминания (@User)', keepCode: 'Оставить блоки кода (```)',
            mode: 'Режим сбора:', modeAuto: 'Авто-сохранение (рекомендуется)', modeManual: 'Ручное управление',
            noScroll: 'Только видимое (без скролла)', startBottom: 'В начало (прокрутить вниз)',
            autoCycles: 'Авто-стоп после N пустых циклов:', autoCyclesHint: '1 цикл ≈ 2.4 сек.',
            includeTime: 'Сохранять дату и время постов', start: 'Начать сбор',
            alertNoMsg: 'Сообщения не найдены! Откройте нужный канал, ветку или переписку.',
            alertNoScroll: 'Не удалось найти полосу прокрутки.', confirmNoZip: 'Не удалось загрузить JSZip. Продолжить без ZIP?',
            headerTotal: 'Всего сообщений:', headerDate: 'Дата выгрузки:', headerPart: 'Часть', headerOf: 'из', headerPartCount: 'Сообщений в части:', headerExportChat: 'ЭКСПОРТ ЧАТА:',
            
            aboutTitle: 'Об авторе',
            aboutDesc: 'Привет! Меня зовут Adam (дискорд: elonmusk5948). Это расширение с открытым исходным кодом создано для удобной архивации чатов Discord. С его помощью вы можете сохранять важные переписки, ролевые игры, данные для нейросетей и т.п в удобном формате (TXT, MD, HTML, JSON, CSV). Спасибо, что скачали и пользуетесь! Если у вас есть вопросы, предложения или вы нашли баг — пишите мне просто в дискорд или по контактам ниже. Расширение работает на полностью бесплатной основе. Но если вы желаете поддержать меня, буду благодарен любому донатну на мой Boosty ниже',
            aboutThanksTitle: 'Особая благодарность',
            aboutThanks: 'Спасибо сообществу Discord и всем, кто тестировал этот скрипт!',
            aboutContactsTitle: 'Контакты и поддержка',
            contactEmail: 'Почта', contactBoosty: 'Boosty', contactGithub: 'GitHub'
        }
    };

    const DEFAULT_SETTINGS = {
        lang: 'en', theme: 'dark', format: 'txt', chunkSize: 0, useZip: false,
        dlImages: true, dlVideos: true, dlAudio: true, dlFiles: true,
        skipBots: false, exportReactions: true, parseMentions: true, keepCode: false,
        mode: 'auto', autoCycles: 8, includeTime: true, emojiMode: 'readable', noScroll: false, startBottom: true
    };

    let settings = { ...DEFAULT_SETTINGS };

    function loadSettings() {
        try {
            const saved = localStorage.getItem('discord_exporter_settings_v4');
            if (saved) settings = { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
        } catch (e) { }
    }

    function saveSettings() {
        try { localStorage.setItem('discord_exporter_settings_v4', JSON.stringify(settings)); } catch (e) { }
    }

    function t(key) { return (STRINGS[settings.lang] && STRINGS[settings.lang][key]) || STRINGS['en'][key] || key; }

    function getThemeCSS() {
        const isDark = settings.theme === 'dark';
        return {
            modalBg: isDark ? '#2b2d31' : '#ffffff', text: isDark ? '#f2f3f5' : '#060607',
            textMuted: isDark ? '#b5bac1' : '#5c5e66', border: isDark ? '#3f4147' : '#e3e5e8',
            inputBg: isDark ? '#1e1f22' : '#f2f3f5', inputBorder: isDark ? '#3f4147' : '#d4d7dc',
            accent: '#5865f2', btnBg: '#5865f2', btnText: '#ffffff',
            mainBtnBg: isDark ? 'rgba(30, 31, 34, 0.85)' : 'rgba(255, 255, 255, 0.9)',
            mainBtnText: isDark ? '#b5bac1' : '#4e5058', mainBtnBorder: isDark ? '#3f4147' : '#d4d7dc',
            btnStopBg: '#da373c', btnSavingBg: '#f0b232'
        };
    }

    function updateMainBtnStyle() {
        if (!mainBtn || isRunning) return;
        const c = getThemeCSS();
        mainBtn.style.background = c.mainBtnBg;
        mainBtn.style.color = c.mainBtnText;
        mainBtn.style.borderColor = c.mainBtnBorder;
        mainBtn.style.backgroundImage = 'none';
        mainBtn.innerText = t('btnExport');
    }

    function createUI() {
        if (document.getElementById('rp-export-btn')) return;
        mainBtn = document.createElement('button');
        mainBtn.id = 'rp-export-btn';
        mainBtn.style.cssText = 'position:fixed; bottom:16px; right:16px; z-index:99998; padding:6px 12px; border-radius:6px; font-weight:500; font-size:12px; cursor:pointer; transition:all 0.2s ease; font-family:sans-serif; border:1px solid transparent; backdrop-filter:blur(4px); overflow:hidden;';
        updateMainBtnStyle();

        mainBtn.onmouseenter = () => { if (!isRunning) { const c = getThemeCSS(); mainBtn.style.background = c.modalBg; mainBtn.style.color = c.text; mainBtn.style.borderColor = c.accent; } };
        mainBtn.onmouseleave = () => { if (!isRunning) updateMainBtnStyle(); };
        mainBtn.onclick = () => {
            if (isRunning) {
                isRunning = false;
                mainBtn.innerText = t('btnSaving');
                const c = getThemeCSS();
                mainBtn.style.background = c.btnSavingBg;
                mainBtn.style.color = '#000';
                mainBtn.style.borderColor = c.btnSavingBg;
            } else {
                currentTab = 'settings';
                toggleModal();
            }
        };
        document.body.appendChild(mainBtn);

        document.addEventListener('keydown', (e) => {
            if (e.altKey && (e.key === 'e' || e.key === 'E' || e.code === 'KeyE')) {
                if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
                e.preventDefault();
                if (!isRunning) { currentTab = 'settings'; toggleModal(); }
            }
        });
    }

    function toggleModal() {
        if (modal) { modal.remove(); modal = null; return; }

        const c = getThemeCSS();
        modal = document.createElement('div');
        modal.id = 'rp-export-modal';
        modal.style.cssText = `position:fixed; bottom:52px; right:16px; width:360px; max-height:90vh; overflow-y:auto; background:${c.modalBg}; color:${c.text}; border:1px solid ${c.border}; border-radius:10px; padding:14px; z-index:99999; box-shadow:0 8px 24px rgba(0,0,0,0.4); font-family:sans-serif; font-size:13px; transition: background 0.2s, color 0.2s;`;

        const renderContent = () => {
            if (currentTab === 'settings') {
                return `
                    <div style="margin-bottom:10px;">
                        <label style="display:block; color:${c.textMuted}; font-size:11px; margin-bottom:4px;">${t('format')}</label>
                        <select id="rp-format" style="width:100%; padding:6px 8px; background:${c.inputBg}; color:${c.text}; border:1px solid ${c.inputBorder}; border-radius:6px; outline:none; font-size:13px;">
                            <option value="txt" ${settings.format === 'txt' ? 'selected' : ''}>${t('formatTxt')}</option>
                            <option value="md" ${settings.format === 'md' ? 'selected' : ''}>${t('formatMd')}</option>
                            <option value="html" ${settings.format === 'html' ? 'selected' : ''}>${t('formatHtml')}</option>
                            <option value="json" ${settings.format === 'json' ? 'selected' : ''}>${t('formatJson')}</option>
                            <option value="csv" ${settings.format === 'csv' ? 'selected' : ''}>${t('formatCsv')}</option>
                        </select>
                    </div>

                    <div style="margin-bottom:10px;">
                        <label style="display:block; color:${c.textMuted}; font-size:11px; margin-bottom:4px;">${t('emoji')}</label>
                        <select id="rp-emoji" style="width:100%; padding:6px 8px; background:${c.inputBg}; color:${c.text}; border:1px solid ${c.inputBorder}; border-radius:6px; outline:none; font-size:13px;">
                            <option value="keep" ${settings.emojiMode === 'keep' ? 'selected' : ''}>${t('emojiKeep')}</option>
                            <option value="readable" ${settings.emojiMode === 'readable' ? 'selected' : ''}>${t('emojiReadable')}</option>
                            <option value="remove" ${settings.emojiMode === 'remove' ? 'selected' : ''}>${t('emojiRemove')}</option>
                        </select>
                    </div>

                    <div style="margin-bottom:10px;">
                        <label style="display:block; color:${c.textMuted}; font-size:11px; margin-bottom:4px;">${t('chunk')}</label>
                        <input type="number" id="rp-chunk-size" value="${settings.chunkSize}" min="0" step="50" placeholder="0" style="width:100%; box-sizing:border-box; padding:6px 8px; background:${c.inputBg}; color:${c.text}; border:1px solid ${c.inputBorder}; border-radius:6px; outline:none; font-size:13px;">
                        <small style="color:${c.textMuted}; font-size:10px;">${t('chunkHint')}</small>
                    </div>

                    <div style="margin-bottom:12px; display:flex; align-items:center; gap:8px;">
                        <input type="checkbox" id="rp-zip" ${settings.useZip ? 'checked' : ''} style="width:15px; height:15px; cursor:pointer; accent-color:${c.accent};">
                        <label for="rp-zip" style="cursor:pointer; user-select:none; font-size:12px; font-weight:bold;">${t('zip')}</label>
                    </div>

                    <div id="rp-media-wrap" style="margin-bottom:12px; padding:10px; background:${c.inputBg}; border-radius:6px; border:1px solid ${c.inputBorder}; opacity: ${settings.useZip ? '1' : '0.5'}; pointer-events: ${settings.useZip ? 'auto' : 'none'}; transition: all 0.2s;">
                        <label style="display:block; color:${c.textMuted}; font-size:11px; margin-bottom:6px; font-weight:bold;">${t('media')}</label>
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                            <div style="display:flex; align-items:center; gap:6px;">
                                <input type="checkbox" id="rp-dl-images" ${settings.dlImages ? 'checked' : ''} style="width:14px; height:14px; accent-color:${c.accent};">
                                <label for="rp-dl-images" style="font-size:12px; cursor:pointer;">${t('dlImages')}</label>
                            </div>
                            <div style="display:flex; align-items:center; gap:6px;">
                                <input type="checkbox" id="rp-dl-videos" ${settings.dlVideos ? 'checked' : ''} style="width:14px; height:14px; accent-color:${c.accent};">
                                <label for="rp-dl-videos" style="font-size:12px; cursor:pointer;">${t('dlVideos')}</label>
                            </div>
                            <div style="display:flex; align-items:center; gap:6px;">
                                <input type="checkbox" id="rp-dl-audio" ${settings.dlAudio ? 'checked' : ''} style="width:14px; height:14px; accent-color:${c.accent};">
                                <label for="rp-dl-audio" style="font-size:12px; cursor:pointer;">${t('dlAudio')}</label>
                            </div>
                            <div style="display:flex; align-items:center; gap:6px;">
                                <input type="checkbox" id="rp-dl-files" ${settings.dlFiles ? 'checked' : ''} style="width:14px; height:14px; accent-color:${c.accent};">
                                <label for="rp-dl-files" style="font-size:12px; cursor:pointer;">${t('dlFiles')}</label>
                            </div>
                        </div>
                    </div>

                    <div style="margin-bottom:12px; display:flex; flex-direction:column; gap:6px; padding:10px; background:${c.inputBg}; border-radius:6px; border:1px solid ${c.inputBorder};">
                        <label style="display:block; color:${c.textMuted}; font-size:11px; margin-bottom:2px; font-weight:bold;">${t('advSettings')}</label>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <input type="checkbox" id="rp-skip-bots" ${settings.skipBots ? 'checked' : ''} style="width:15px; height:15px; cursor:pointer; accent-color:${c.accent};">
                            <label for="rp-skip-bots" style="cursor:pointer; user-select:none; font-size:12px;">${t('skipBots')}</label>
                        </div>
                        <div style="display:flex; align-items:flex-start; gap:8px; flex-direction:column;">
                            <div style="display:flex; align-items:center; gap:8px;">
                                <input type="checkbox" id="rp-export-reactions" ${settings.exportReactions ? 'checked' : ''} style="width:15px; height:15px; cursor:pointer; accent-color:${c.accent};">
                                <label for="rp-export-reactions" style="cursor:pointer; user-select:none; font-size:12px;">${t('exportReactions')}</label>
                            </div>
                            <small style="color:${c.textMuted}; font-size:10px; margin-left:23px; margin-top:-4px;">${t('reactionsNote')}</small>
                        </div>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <input type="checkbox" id="rp-parse-mentions" ${settings.parseMentions ? 'checked' : ''} style="width:15px; height:15px; cursor:pointer; accent-color:${c.accent};">
                            <label for="rp-parse-mentions" style="cursor:pointer; user-select:none; font-size:12px;">${t('parseMentions')}</label>
                        </div>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <input type="checkbox" id="rp-keep-code" ${settings.keepCode ? 'checked' : ''} style="width:15px; height:15px; cursor:pointer; accent-color:${c.accent};">
                            <label for="rp-keep-code" style="cursor:pointer; user-select:none; font-size:12px;">${t('keepCode')}</label>
                        </div>
                    </div>

                    <div style="margin-bottom:12px; display:flex; flex-direction:column; gap:6px;">
                        <div style="display:flex; align-items:center; gap:8px;">
                            <input type="checkbox" id="rp-no-scroll" ${settings.noScroll ? 'checked' : ''} style="width:15px; height:15px; cursor:pointer; accent-color:${c.accent};">
                            <label for="rp-no-scroll" style="cursor:pointer; user-select:none; font-size:12px;">${t('noScroll')}</label>
                        </div>
                        <div id="rp-start-bottom-wrap" style="display:flex; align-items:center; gap:8px; opacity: ${settings.noScroll ? '0.5' : '1'}; pointer-events: ${settings.noScroll ? 'none' : 'auto'}; transition: all 0.2s;">
                            <input type="checkbox" id="rp-start-bottom" ${settings.startBottom ? 'checked' : ''} style="width:15px; height:15px; cursor:pointer; accent-color:${c.accent};">
                            <label for="rp-start-bottom" style="cursor:pointer; user-select:none; font-size:12px;">${t('startBottom')}</label>
                        </div>
                    </div>

                    <div id="rp-auto-wrap" style="margin-bottom:10px; opacity: ${settings.noScroll ? '0.5' : '1'}; pointer-events: ${settings.noScroll ? 'none' : 'auto'}; transition: all 0.2s;">
                        <label style="display:block; color:${c.textMuted}; font-size:11px; margin-bottom:6px;">${t('mode')}</label>
                        <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
                            <input type="radio" name="rp-mode" id="rp-mode-auto" value="auto" ${settings.mode === 'auto' ? 'checked' : ''} style="width:14px; height:14px; cursor:pointer; accent-color:${c.accent};">
                            <label for="rp-mode-auto" style="cursor:pointer; user-select:none; font-size:12px;">${t('modeAuto')}</label>
                        </div>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <input type="radio" name="rp-mode" id="rp-mode-manual" value="manual" ${settings.mode === 'manual' ? 'checked' : ''} style="width:14px; height:14px; cursor:pointer; accent-color:${c.accent};">
                            <label for="rp-mode-manual" style="cursor:pointer; user-select:none; font-size:12px;">${t('modeManual')}</label>
                        </div>
                    </div>

                    <div id="rp-auto-cycles-wrap" style="margin-bottom:12px; display: ${(settings.mode === 'auto' && !settings.noScroll) ? 'block' : 'none'};">
                        <label style="display:block; color:${c.textMuted}; font-size:11px; margin-bottom:4px;">${t('autoCycles')}</label>
                        <input type="number" id="rp-auto-cycles" value="${settings.autoCycles}" min="1" step="1" style="width:100%; box-sizing:border-box; padding:6px 8px; background:${c.inputBg}; color:${c.text}; border:1px solid ${c.inputBorder}; border-radius:6px; outline:none; font-size:13px;">
                    </div>

                    <div style="margin-bottom:14px; display:flex; align-items:center; gap:8px;">
                        <input type="checkbox" id="rp-include-time" ${settings.includeTime ? 'checked' : ''} style="width:15px; height:15px; cursor:pointer; accent-color:${c.accent};">
                        <label for="rp-include-time" style="cursor:pointer; user-select:none; font-size:12px;">${t('includeTime')}</label>
                    </div>

                    <button id="rp-start-btn" style="width:100%; padding:8px; background:${c.btnBg}; color:${c.btnText}; border:none; border-radius:6px; font-weight:600; cursor:pointer; font-size:13px;">${t('start')}</button>
                `;
            } else {
                // ABOU
                return `
                    <div style="line-height: 1.6; padding: 0 4px;">
                        <h3 style="margin: 0 0 10px 0; color: ${c.accent}; font-size: 16px;">${t('aboutTitle')}</h3>
                        <p style="margin-bottom: 20px; color: ${c.text}; font-size: 13px;">${t('aboutDesc')}</p>

                        <h4 style="margin: 0 0 6px 0; color: ${c.text}; font-size: 13px;">${t('aboutThanksTitle')}</h4>
                        <p style="margin-bottom: 20px; color: ${c.textMuted}; font-size: 12px;">${t('aboutThanks')}</p>

                        <h4 style="margin: 0 0 10px 0; color: ${c.text}; font-size: 13px;">${t('aboutContactsTitle')}</h4>
                        <div style="display: flex; flex-direction: column; gap: 8px;">
                            <a href="mailto:kitfisto7878@gmail.com" style="color: ${c.accent}; text-decoration: none; font-size: 12px; display: flex; align-items: center; gap: 8px;">📧 ${t('contactEmail')}: kitfisto7878@gmail.com</a>
                            <a href="https://boosty.to/elonmusk5948" target="_blank" style="color: ${c.accent}; text-decoration: none; font-size: 12px; display: flex; align-items: center; gap: 8px;">💛 ${t('contactBoosty')}: boosty.to/elonmusk5948</a>
                            <a href="https://github.com/elonmusk5948" target="_blank" style="color: ${c.accent}; text-decoration: none; font-size: 12px; display: flex; align-items: center; gap: 8px;">🐙 ${t('contactGithub')}: github.com/elonmusk5948</a>
                        </div>
                    </div>
                `;
            }
        };

        modal.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1px solid ${c.border}; padding-bottom:6px;">
                <div style="display:flex; gap:14px;">
                    <span id="tab-settings" style="cursor:pointer; font-size:14px; font-weight:${currentTab === 'settings' ? 'bold' : 'normal'}; color:${currentTab === 'settings' ? c.text : c.textMuted}; transition: 0.2s;">${t('tabSettings')}</span>
                    <span id="tab-about" style="cursor:pointer; font-size:14px; font-weight:${currentTab === 'about' ? 'bold' : 'normal'}; color:${currentTab === 'about' ? c.text : c.textMuted}; transition: 0.2s;">${t('tabAbout')}</span>
                </div>
                <div style="display:flex; gap:8px; align-items:center;">
                    <select id="rp-lang" style="background:transparent; border:none; color:${c.textMuted}; cursor:pointer; outline:none; font-size:12px;">
                        <option value="en" ${settings.lang === 'en' ? 'selected' : ''}>EN</option>
                        <option value="ru" ${settings.lang === 'ru' ? 'selected' : ''}>RU</option>
                    </select>
                    <span id="rp-theme-btn" style="cursor:pointer; font-size:14px;" title="Toggle theme">${settings.theme === 'light' ? '🌙' : '☀️'}</span>
                    <span id="rp-close-modal" style="cursor:pointer; color:${c.textMuted}; font-size:18px; line-height:1;">&times;</span>
                </div>
            </div>
            <div id="rp-tab-content">
                ${renderContent()}
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById('rp-close-modal').onclick = () => { modal.remove(); modal = null; };
        document.getElementById('rp-lang').onchange = (e) => { settings.lang = e.target.value; saveSettings(); modal.remove(); modal=null; toggleModal(); };
        document.getElementById('rp-theme-btn').onclick = () => { settings.theme = settings.theme === 'light' ? 'dark' : 'light'; saveSettings(); updateMainBtnStyle(); modal.remove(); modal=null; toggleModal(); };

        document.getElementById('tab-settings').onclick = () => { currentTab = 'settings'; modal.remove(); modal=null; toggleModal(); };
        document.getElementById('tab-about').onclick = () => { currentTab = 'about'; modal.remove(); modal=null; toggleModal(); };

        if (currentTab === 'settings') {
            const updateUI = () => {
                const isAuto = document.getElementById('rp-mode-auto').checked;
                const noScroll = document.getElementById('rp-no-scroll').checked;
                const useZip = document.getElementById('rp-zip').checked;

                document.getElementById('rp-auto-cycles-wrap').style.display = (isAuto && !noScroll) ? 'block' : 'none';
                document.getElementById('rp-auto-wrap').style.opacity = noScroll ? '0.5' : '1';
                document.getElementById('rp-auto-wrap').style.pointerEvents = noScroll ? 'none' : 'auto';

                document.getElementById('rp-start-bottom-wrap').style.opacity = noScroll ? '0.5' : '1';
                document.getElementById('rp-start-bottom-wrap').style.pointerEvents = noScroll ? 'none' : 'auto';
                document.getElementById('rp-start-bottom').disabled = noScroll;

                const mediaWrap = document.getElementById('rp-media-wrap');
                mediaWrap.style.opacity = useZip ? '1' : '0.5';
                mediaWrap.style.pointerEvents = useZip ? 'auto' : 'none';
                document.getElementById('rp-dl-images').disabled = !useZip;
                document.getElementById('rp-dl-videos').disabled = !useZip;
                document.getElementById('rp-dl-audio').disabled = !useZip;
                document.getElementById('rp-dl-files').disabled = !useZip;
            };

            document.getElementById('rp-mode-auto').onchange = updateUI;
            document.getElementById('rp-mode-manual').onchange = updateUI;
            document.getElementById('rp-no-scroll').onchange = updateUI;
            document.getElementById('rp-zip').onchange = updateUI;

            document.getElementById('rp-start-btn').onclick = () => {
                settings.format = document.getElementById('rp-format').value;
                settings.emojiMode = document.getElementById('rp-emoji').value;
                settings.chunkSize = parseInt(document.getElementById('rp-chunk-size').value, 10) || 0;
                settings.includeTime = document.getElementById('rp-include-time').checked;
                settings.mode = document.getElementById('rp-mode-auto').checked ? 'auto' : 'manual';
                settings.useZip = document.getElementById('rp-zip').checked;
                settings.dlImages = document.getElementById('rp-dl-images').checked;
                settings.dlVideos = document.getElementById('rp-dl-videos').checked;
                settings.dlAudio = document.getElementById('rp-dl-audio').checked;
                settings.dlFiles = document.getElementById('rp-dl-files').checked;
                settings.skipBots = document.getElementById('rp-skip-bots').checked;
                settings.exportReactions = document.getElementById('rp-export-reactions').checked;
                settings.parseMentions = document.getElementById('rp-parse-mentions').checked;
                settings.keepCode = document.getElementById('rp-keep-code').checked;
                settings.autoCycles = parseInt(document.getElementById('rp-auto-cycles').value, 10) || 8;
                settings.noScroll = document.getElementById('rp-no-scroll').checked;
                settings.startBottom = document.getElementById('rp-start-bottom').checked;
                saveSettings();
                modal.remove(); modal = null;
                startExport(settings);
            };
        }
    }

    // ---------------- Helpers ----------------
    function getChatName() {
        const headers = Array.from(document.querySelectorAll('section[aria-label] h1, section[aria-label] h2, [class*="titleWrapper_"] h1, [class*="title_"]'));
        const valid = headers.map(el => el.innerText.trim()).filter(txt => txt.length > 0 && txt !== 'Discord' && !txt.includes('\n'));
        const raw = valid.length > 0 ? valid[valid.length - 1] : 'discord_chat';
        return raw.replace(/[^a-zA-Zа-яА-ЯёЁ0-9 _-]/g, '').trim() || 'discord_chat';
    }

    function extractTimestamp(msgEl) {
        const timeEl = msgEl.querySelector('time');
        if (!timeEl) return '';
        const datetime = timeEl.getAttribute('datetime');
        if (datetime) {
            const d = new Date(datetime);
            if (!isNaN(d.getTime())) return d.toLocaleString(settings.lang === 'ru' ? 'ru-RU' : 'en-US', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
        }
        return timeEl.innerText.trim();
    }

    function cleanText(html, emojiMode, keepCode, parseMentions) {
        let text = html;

        if (keepCode) {
            text = text.replace(/<pre[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi, '\n```\n$1\n```\n');
            text = text.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`');
        } else {
            text = text.replace(/<pre[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi, '$1\n');
            text = text.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '$1');
        }

        text = text.replace(/<br\s*\/?>|<\/p>|<\/div>/gi, '\n');

        if (emojiMode !== 'keep') {
            text = text.replace(/<img[^>]*class="[^"]*emoji[^"]*"[^>]*alt="([^"]+)"[^>]*>/gi, (match, alt) => {
                return emojiMode === 'remove' ? '' : alt;
            });
        }

        if (parseMentions) {
            text = text.replace(/<@!?(\d+)>/g, '@User');
        }

        text = text.replace(/<[^>]+>/g, '');

        const txt = document.createElement('textarea');
        txt.innerHTML = text;
        return txt.value.trim();
    }

    function escapeCSV(str) {
        if (str == null) return '';
        return '"' + String(str).replace(/"/g, '""') + '"';
    }

    function escapeHTML(str) {
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    async function ensureJSZip() {
        if (typeof JSZip !== 'undefined') return true;
        try {
            await new Promise((resolve, reject) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'; s.onload = resolve; s.onerror = reject; document.head.appendChild(s); });
            return typeof JSZip !== 'undefined';
        } catch (e) { return false; }
    }

    function downloadBlob(blob, filename) {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        setTimeout(() => { document.body.removeChild(link); URL.revokeObjectURL(link.href); }, 2000);
    }

    // ---------------- Main export ----------------
    async function startExport(options) {
        const sampleMsg = document.querySelector('[id^="chat-messages-"], [id^="message-content-"]');
        if (!sampleMsg) return alert(t('alertNoMsg'));

        let scroller = sampleMsg.parentElement;
        while (scroller && scroller !== document.body) {
            const style = window.getComputedStyle(scroller);
            if (style.overflowY === 'scroll' || style.overflowY === 'auto') break;
            scroller = scroller.parentElement;
        }
        if (!scroller || scroller === document.body) return alert(t('alertNoScroll'));

        if (options.useZip) {
            const ready = await ensureJSZip();
            if (!ready && !confirm(t('confirmNoZip'))) return;
            options.useZip = ready;
        }

        const chatName = getChatName();
        const c = getThemeCSS();

        isRunning = true;
        mainBtn.style.background = c.btnStopBg;
        mainBtn.style.color = 'white';
        mainBtn.style.borderColor = c.btnStopBg;
        mainBtn.style.backgroundImage = 'none';

        if (options.startBottom && !options.noScroll) {
            mainBtn.innerText = t('btnSaving');
            scroller.scrollTop = scroller.scrollHeight;
            await new Promise(r => setTimeout(r, 1500));
        }

        mainBtn.innerText = options.noScroll ? t('btnSaving') : (options.mode === 'auto' ? `${t('btnCollecting')}… (0) ${t('btnClickStop')}` : `${t('btnStopSave')} (0)`);

        const collected = new Map();
        let stuckCycles = 0;

        function fakeWheel(deltaY) {
            scroller.dispatchEvent(new WheelEvent('wheel', { deltaY, deltaMode: 0, bubbles: true, cancelable: true, view: window }));
            scroller.scrollTop += deltaY;
        }

        const collectMessages = () => {
            const messages = scroller.querySelectorAll('[id^="chat-messages-"], li[class*="messageListItem"]');
            let currentAuthor = 'Unknown';
            let currentTime = '';

            messages.forEach(msg => {
                const isBot = !!msg.querySelector('[class*="botTag_"]');
                if (options.skipBots && isBot) return;

                const authorEl = msg.querySelector('[class*="username_"], [id^="message-username-"]');
                if (authorEl) {
                    currentAuthor = authorEl.innerText.replace(/\s*(?:БОТ|BOT|APP|ПРИЛОЖЕНИЕ)\s*$/i, '').trim() || 'Unknown';
                }

                const msgTime = extractTimestamp(msg);
                if (msgTime) currentTime = msgTime;

                const contentEl = msg.querySelector('[id^="message-content-"]');

                const reactions = [];
                if (options.exportReactions) {
                    msg.querySelectorAll('div[class*="reaction_"]:not([class*="reactionInner_"])').forEach(reactEl => {
                        let label = reactEl.getAttribute('aria-label');
                        if (label) {
                            label = label.replace(/, click.*$/i, '').replace(/, нажмите.*$/i, '').trim();
                            reactions.push(label);
                        } else {
                            const emojiImg = reactEl.querySelector('img[class*="emoji"]');
                            const emojiText = emojiImg ? emojiImg.getAttribute('alt') : reactEl.innerText.split('\n')[0].trim();
                            const countEl = reactEl.querySelector('[class*="reactionCount"]');
                            const count = countEl ? countEl.innerText.trim() : '';
                            if (emojiText) reactions.push(`${emojiText} ${count}`.trim());
                        }
                    });
                }

                const attachments = [];
                msg.querySelectorAll('a[class*="attachment_"], img[class*="image_"], a[href*="cdn.discordapp.com"], video, audio').forEach(el => {
                    let url = el.href || el.src;
                    if (!url || !url.startsWith('http') || url.includes('data:')) return;

                    let type = 'file';
                    if (el.tagName.toLowerCase() === 'video' || url.match(/\.(mp4|webm|mov)(\?.*)?$/i)) type = 'video';
                    else if (el.tagName.toLowerCase() === 'audio' || url.match(/\.(mp3|ogg|wav|m4a)(\?.*)?$/i) || (el.className && typeof el.className === 'string' && el.className.includes('audio'))) type = 'audio';
                    else if (el.tagName.toLowerCase() === 'img' || url.match(/\.(jpeg|jpg|gif|png|webp)(\?.*)?$/i)) type = 'image';

                    attachments.push({ url, type });
                });

                const uniqueAtts = [];
                const seenUrls = new Set();
                attachments.forEach(a => {
                    if (!seenUrls.has(a.url)) { seenUrls.add(a.url); uniqueAtts.push(a); }
                });

                if ((contentEl && contentEl.innerHTML.trim() !== '') || uniqueAtts.length > 0) {
                    const text = contentEl ? cleanText(contentEl.innerHTML, options.emojiMode, options.keepCode, options.parseMentions) : '';
                    if (!text && uniqueAtts.length === 0 && reactions.length === 0) return;

                    const msgKey = (contentEl && contentEl.id) || msg.id || String(Math.random());
                    const existing = collected.get(msgKey);

                    if (!existing) {
                        collected.set(msgKey, { author: currentAuthor, time: currentTime, text: text, attachments: uniqueAtts, reactions: reactions });
                    } else {
                        if ((existing.author === 'Unknown' || existing.author === 'Неизвестный') && currentAuthor !== 'Unknown') existing.author = currentAuthor;
                        if (!existing.time && currentTime) existing.time = currentTime;

                        const existingUrls = new Set(existing.attachments.map(a => a.url));
                        uniqueAtts.forEach(a => {
                            if (!existingUrls.has(a.url)) existing.attachments.push(a);
                        });

                        existing.reactions = [...new Set([...existing.reactions, ...reactions])];
                    }
                }
            });
        };

        if (options.noScroll) {
            collectMessages();
        } else {
            while (isRunning) {
                collectMessages();
                mainBtn.innerText = options.mode === 'auto' ? `${t('btnCollecting')}… (${collected.size}) ${t('btnClickStop')}` : `${t('btnStopSave')} (${collected.size})`;

                const prevScroll = scroller.scrollTop;
                const prevSize = collected.size;
                fakeWheel(-1500);
                await new Promise(r => setTimeout(r, 900));

                if (scroller.scrollTop === prevScroll || collected.size === prevSize) {
                    stuckCycles++;
                    fakeWheel(800);
                    await new Promise(r => setTimeout(r, 300));
                    fakeWheel(-2500);
                    await new Promise(r => setTimeout(r, 1200));
                    if (stuckCycles % 5 === 0) {
                        scroller.scrollTop += 2000;
                        await new Promise(r => setTimeout(r, 400));
                        scroller.scrollTop = 0;
                    }
                    if (options.mode === 'auto' && stuckCycles >= options.autoCycles) {
                        isRunning = false;
                        mainBtn.innerText = t('btnSaving');
                        mainBtn.style.background = c.btnSavingBg;
                        mainBtn.style.color = '#000';
                        mainBtn.style.borderColor = c.btnSavingBg;
                        break;
                    }
                } else {
                    stuckCycles = 0;
                }
            }
        }

        const sorted = Array.from(collected.entries()).sort(([kA], [kB]) => {
            const idA = String(kA).replace(/\D/g, '');
            const idB = String(kB).replace(/\D/g, '');
            return idA.length === idB.length ? idA.localeCompare(idB) : idA.length - idB.length;
        }).map(([, data]) => data);

        const now = new Date();
        const dateHuman = now.toLocaleDateString(settings.lang === 'ru' ? 'ru-RU' : 'en-US');
        const dateFile = String(now.getDate()).padStart(2, '0') + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + now.getFullYear();

        // --- FORMATTERS ---
        const formatTxtMd = (chunk) => {
            const separator = options.format === 'md' ? '\n\n---\n\n' : '\n\n';
            return chunk.map(d => {
                const timeStr = (options.includeTime && d.time) ? ` (${d.time})` : '';
                let text = d.text;
                if (d.attachments.length > 0) {
                    const attNames = d.attachments.map(a => a.url).join('\n');
                    text += (text ? '\n' : '') + `[Attachments:]\n${attNames}`;
                }
                if (d.reactions && d.reactions.length > 0) {
                    text += (text ? '\n' : '') + `[Reactions: ${d.reactions.join(', ')}]`;
                }
                return options.format === 'md' ? `### ${d.author}${timeStr}\n${text}` : `[${d.author}${timeStr}]: ${text}`;
            }).join(separator);
        };

        const formatHTML = (chunk) => {
            let html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
                body { font-family: sans-serif; background: #313338; color: #dbdee1; padding: 20px; }
                .msg { margin-bottom: 15px; display: flex; flex-direction: column; }
                .header { font-size: 0.9em; margin-bottom: 4px; }
                .author { font-weight: bold; color: #f2f3f5; margin-right: 8px; }
                .time { color: #949ba4; font-size: 0.8em; }
                .text { white-space: pre-wrap; line-height: 1.4; }
                img { max-width: 400px; border-radius: 4px; margin-top: 5px; }
                .att { display: inline-block; padding: 4px 8px; background: #2b2d31; border-radius: 4px; color: #00a8fc; text-decoration: none; margin-top: 4px; font-size: 12px; }
                .reactions { display: flex; gap: 4px; margin-top: 6px; flex-wrap: wrap; }
                .reaction { background: rgba(79, 84, 92, 0.16); border: 1px solid transparent; border-radius: 8px; padding: 2px 6px; font-size: 12px; display: flex; align-items: center; gap: 4px; }
            </style></head><body>`;
            html += `<h2>${escapeHTML(chatName)}</h2>`;
            chunk.forEach(d => {
                html += `<div class="msg"><div class="header"><span class="author">${escapeHTML(d.author)}</span>`;
                if (options.includeTime && d.time) html += `<span class="time">${escapeHTML(d.time)}</span>`;
                html += `</div><div class="text">${escapeHTML(d.text)}</div>`;

                d.attachments.forEach(a => {
                    if (a.type === 'image') html += `<a href="${escapeHTML(a.url)}" target="_blank"><img src="${escapeHTML(a.url)}" alt="image"></a>`;
                    else html += `<br><a href="${escapeHTML(a.url)}" target="_blank" class="att">📎 ${escapeHTML(a.type.toUpperCase())} attachment</a>`;
                });

                if (d.reactions && d.reactions.length > 0) {
                    html += `<div class="reactions">`;
                    d.reactions.forEach(r => {
                        html += `<div class="reaction">${escapeHTML(r)}</div>`;
                    });
                    html += `</div>`;
                }

                html += `</div>`;
            });
            html += `</body></html>`;
            return html;
        };

        const formatJSON = (chunk) => {
            return JSON.stringify(chunk.map(d => ({
                author: d.author, time: options.includeTime ? d.time : undefined,
                text: d.text, attachments: d.attachments.length ? d.attachments : undefined,
                reactions: d.reactions.length ? d.reactions : undefined
            })), null, 2);
        };

        const formatCSV = (chunk) => {
            let csv = 'Author,Time,Message,Attachments,Reactions\n';
            chunk.forEach(d => {
                const attUrls = d.attachments.map(a => a.url).join(' | ');
                const reacts = d.reactions.join(' | ');
                csv += `${escapeCSV(d.author)},${escapeCSV(options.includeTime ? d.time : '')},${escapeCSV(d.text)},${escapeCSV(attUrls)},${escapeCSV(reacts)}\n`;
            });
            return csv;
        };

        const generateFileContent = (chunk, partNum, totalParts) => {
            const count = chunk.length;
            let header = '';

            if (options.format === 'txt' || options.format === 'md') {
                const partStr = t('headerPart');
                const ofStr = t('headerOf');
                const countStr = t('headerPartCount');
                const dateStr = t('headerDate');
                const totalStr = t('headerTotal');
                const exportStr = t('headerExportChat');

                if (options.format === 'md') {
                    if (partNum) header = '# ' + chatName + ' (' + partStr + ' ' + partNum + ' ' + ofStr + ' ' + totalParts + ')\n' + countStr + ' ' + count + ' | ' + dateStr + ' ' + dateHuman + '\n\n---\n\n';
                    else header = '# ' + chatName + '\n' + totalStr + ' ' + count + ' | ' + dateStr + ' ' + dateHuman + '\n\n---\n\n';
                } else {
                    if (partNum) header = '=== ' + chatName + ' (' + partStr + ' ' + partNum + ' ' + ofStr + ' ' + totalParts + ') ===\n' + countStr + ' ' + count + ' | ' + dateStr + ' ' + dateHuman + '\n====================================\n\n';
                    else header = '=== ' + exportStr + ' ' + chatName + ' ===\n' + totalStr + ' ' + count + ' | ' + dateStr + ' ' + dateHuman + '\n====================================\n\n';
                }
            }

            let body = '';
            if (options.format === 'txt' || options.format === 'md') body = formatTxtMd(chunk);
            else if (options.format === 'html') body = formatHTML(chunk);
            else if (options.format === 'json') body = formatJSON(chunk);
            else if (options.format === 'csv') body = formatCSV(chunk);

            return header + body;
        };

        const chunks = [];
        if (options.chunkSize > 0 && sorted.length > options.chunkSize) {
            const totalParts = Math.ceil(sorted.length / options.chunkSize);
            for (let i = 0; i < sorted.length; i += options.chunkSize) {
                const partNum = Math.floor(i / options.chunkSize) + 1;
                const chunkData = sorted.slice(i, i + options.chunkSize);
                chunks.push({ name: `${chatName}_part${partNum}.${options.format}`, content: generateFileContent(chunkData, partNum, totalParts) });
            }
        } else {
            chunks.push({ name: `${chatName}.${options.format}`, content: generateFileContent(sorted, 0, 1) });
        }

        // --- ZIP & ATTACHMENTS ---
        if (options.useZip) {
            const zip = new JSZip();

            const allAttachments = [...new Set(sorted.flatMap(m => m.attachments))].filter(a => {
                if (a.type === 'image' && !options.dlImages) return false;
                if (a.type === 'video' && !options.dlVideos) return false;
                if (a.type === 'audio' && !options.dlAudio) return false;
                if (a.type === 'file' && !options.dlFiles) return false;
                return true;
            });

            if (allAttachments.length > 0) {
                const folder = zip.folder("attachments");

                for (let i = 0; i < allAttachments.length; i++) {
                    try {
                        const att = allAttachments[i];
                        const percent = Math.round(((i + 1) / allAttachments.length) * 100);

                        mainBtn.innerText = `Attachments... ${percent}%`;
                        mainBtn.style.background = `linear-gradient(90deg, ${c.btnSavingBg} ${percent}%, ${c.mainBtnBg} ${percent}%)`;
                        mainBtn.style.color = percent > 50 ? '#000' : c.text;

                        const res = await fetch(att.url);
                        if (!res.ok) throw new Error('HTTP ' + res.status);
                        const blob = await res.blob();

                        let ext = 'dat';
                        try {
                            const pathname = new URL(att.url).pathname;
                            const parts = pathname.split('.');
                            if (parts.length > 1) ext = parts.pop().toLowerCase();
                        } catch (e) { }

                        const fileName = `${att.type}_${String(i+1).padStart(3, '0')}.${ext}`;
                        folder.file(fileName, blob);

                        sorted.forEach(m => {
                            m.attachments = m.attachments.map(a => a.url === att.url ? { ...a, url: `attachments/${fileName}` } : a);
                        });

                    } catch (e) {
                        console.warn('Failed to download attachment:', allAttachments[i].url, e);
                    }
                }
                mainBtn.innerText = t('btnSaving');
                mainBtn.style.background = c.btnSavingBg;
                mainBtn.style.backgroundImage = 'none';
            }

            const updatedChunks = [];
            if (options.chunkSize > 0 && sorted.length > options.chunkSize) {
                const totalParts = Math.ceil(sorted.length / options.chunkSize);
                for (let i = 0; i < sorted.length; i += options.chunkSize) {
                    const partNum = Math.floor(i / options.chunkSize) + 1;
                    const chunkData = sorted.slice(i, i + options.chunkSize);
                    updatedChunks.push({ name: `${chatName}_part${partNum}.${options.format}`, content: generateFileContent(chunkData, partNum, totalParts) });
                }
            } else {
                updatedChunks.push({ name: `${chatName}.${options.format}`, content: generateFileContent(sorted, 0, 1) });
            }

            updatedChunks.forEach(f => zip.file(f.name, f.content));

            const zipName = `${chatName}_${dateFile}${updatedChunks.length > 1 ? `_${updatedChunks.length}parts` : ''}.zip`;
            const blob = await zip.generateAsync({ type: 'blob' });
            downloadBlob(blob, zipName);

        } else {
            for (let i = 0; i < chunks.length; i++) {
                const mime = options.format === 'html' ? 'text/html;charset=utf-8' :
                             options.format === 'json' ? 'application/json;charset=utf-8' :
                             options.format === 'csv' ? 'text/csv;charset=utf-8' :
                             options.format === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8';
                downloadBlob(new Blob([chunks[i].content], { type: mime }), chunks[i].name);
                if (chunks.length > 1) await new Promise(r => setTimeout(r, 1500));
            }
        }

        isRunning = false;
        updateMainBtnStyle();
    }

    loadSettings();
    setInterval(createUI, 2000);
})();
