/* global hexo */
'use strict';

const getTag = require('hexo-tag-link-preview/lib/generator');
const { htmlTag } = require('hexo-util');

// node_modules 内のプラグインを書き換えるとインストールのたびに戻るため、同名のタグを登録し直して上書きする。
// プラグイン任せにしないのは、取得が決着しないと hexo generate が何も出力せず終了コード 0 で終わるため。
const TIMEOUT_MS = 20000;

hexo.extend.tag.register(
  'linkPreview',
  (args) => {
    const [url, target, rel] = args;
    const { descriptionLength = 140, className = 'link-preview' } = hexo.config.linkPreview || {};
    const fallback = htmlTag('a', { href: url, target, rel }, url);
    let timer;
    const timeout = new Promise((resolve) => {
      timer = setTimeout(() => {
        hexo.log.warn(`linkPreview: ${url} が ${TIMEOUT_MS}ms 以内に取得できなかったため通常のリンクにします`);
        resolve(fallback);
      }, TIMEOUT_MS);
    });
    const preview = getTag({ url, target, rel, descriptionLength, className }).then((tag) => tag || fallback);
    return Promise.race([preview, timeout]).finally(() => clearTimeout(timer));
  },
  { async: true },
);
