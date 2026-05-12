// ==UserScript==
// @name         WeLearn 自动填充答案脚本
// @namespace    http://tampermonkey.net/
// @version      2.6.2
// @description  极简迷你按钮，点击后自动提取并填入WeLearn平台作业答案，仅短暂提示，无面板
// @author       hjh1047825938
// @match        *://*/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const sleep = async ms => new Promise(res => setTimeout(() => res(), ms));

    // Toast 轻提示（自动消失）
    function showToast(msg, duration = 2000) {
        const old = document.getElementById('toast-tip');
        if (old) old.remove();
        const tip = document.createElement('div');
        tip.id = 'toast-tip';
        tip.textContent = msg;
        tip.style.cssText = `
            position: fixed; top: 60px; right: 20px; background: rgba(0,0,0,0.75);
            color: white; padding: 8px 18px; border-radius: 20px; font-size: 13px;
            z-index: 2147483647; pointer-events: none; transition: opacity 0.3s;
        `;
        document.body.appendChild(tip);
        setTimeout(() => {
            tip.style.opacity = '0';
            setTimeout(() => tip.remove(), 300);
        }, duration);
    }

    async function extractAndFillAnswers() {
        const iframe = document.getElementById('contentFrame');
        if (!iframe) return [];
        const doc = iframe.contentDocument || iframe.contentWindow.document;
        if (!doc) return [];

        // 激活正确答案
        doc.querySelectorAll('li[data-choiced]:not([data-solution])').forEach(el => el.click());
        doc.querySelectorAll('li[data-solution]:not([data-choiced])').forEach(el => el.click());
        await sleep(300);

        const results = doc.querySelectorAll('div[data-itemtype="result"]');
        const count = results.length;

        results.forEach((result) => {
            let solution = result.textContent.trim();
            let answer = '';

            if (solution) {
                answer = solution.split("/")[0]
                                 .replace('(Answers may vary.)', '')
                                 .replace(/[ \n]+/g, ' ')
                                 .trim();
            } else {
                let ancestor = result.parentElement;
                let foundLi = null;
                for (let depth = 0; depth < 6; depth++) {
                    if (!ancestor) break;
                    const lis = ancestor.querySelectorAll('li[data-solution]');
                    if (lis.length > 0) {
                        foundLi = lis[0];
                        break;
                    }
                    ancestor = ancestor.parentElement;
                }
                if (foundLi) {
                    answer = foundLi.textContent.replace(/\s+/g, ' ').trim();
                }
            }

            const questionContainer = result.closest('div')?.parentElement;
            if (questionContainer && answer) {
                const input = questionContainer.querySelector('input[data-itemtype="input"]');
                if (input) input.value = answer;

                const myResult = questionContainer.querySelector('div[data-itemtype="myresult"]');
                if (myResult) myResult.innerHTML = answer;

                const choiceList = questionContainer.querySelector('div[data-controltype="choice"]');
                if (choiceList) {
                    const optionItems = choiceList.querySelectorAll('li[data-solution=""]');
                    optionItems.forEach(option => option.setAttribute('data-choiced', ''));
                }

                const textarea = questionContainer.querySelector('textarea[data-itemtype="textarea"]');
                if (textarea) textarea.value = answer;
            }
        });

        return count;
    }

    let isLoading = false;
    window.addEventListener('load', () => {
        if (!document.getElementById('contentFrame')) return;

        // 迷你图标按钮
        const btn = document.createElement('button');
        btn.textContent = '⚡';
        btn.title = '点击自动填充全部答案（不会弹出面板）';
        btn.style.cssText = `
            position: fixed; top: 15px; right: 15px; z-index: 2147483646;
            width: 36px; height: 36px; border-radius: 50%; border: none;
            background: rgba(0, 123, 255, 0.8);
            color: white; font-size: 18px; line-height: 36px; text-align: center;
            cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,0.2);
            transition: background 0.2s, transform 0.1s;
        `;
        btn.onmouseover = () => {
            btn.style.background = 'rgba(0, 86, 179, 0.9)';
            btn.style.transform = 'scale(1.1)';
        };
        btn.onmouseout = () => {
            btn.style.background = 'rgba(0, 123, 255, 0.8)';
            btn.style.transform = 'scale(1)';
        };

        btn.onclick = async () => {
            if (isLoading) {
                showToast('⏳ 正在提取中，请稍候...');
                return;
            }
            isLoading = true;
            btn.textContent = '⏳';
            btn.style.background = 'rgba(108, 117, 125, 0.8)';

            try {
                const filled = await extractAndFillAnswers();
                if (filled === 0) {
                    showToast('⚠️ 未找到可填充的答案区域');
                } else {
                    showToast(`✅ 已自动填充 ${filled} 道题的答案`);
                }
            } catch (e) {
                console.error('[填充器] 出错', e);
                showToast('❌ 填充失败，请查看控制台');
            } finally {
                isLoading = false;
                btn.textContent = '⚡';
                btn.style.background = 'rgba(0, 123, 255, 0.8)';
            }
        };

        document.body.appendChild(btn);
    });
})();
