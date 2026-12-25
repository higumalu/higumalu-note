// hexo-renderer-kramed handles _ inside $$...$$ correctly.
// This script does minimal cleanup just in case.
'use strict';

hexo.extend.filter.register('after_render:html', function(content) {
  if (!content || !content.includes('$$')) return content;
  // Remove any remaining <em>/</em> from math blocks (conservative), skip code
  content = content.replace(/<(pre|code)\b[\s\S]*?<\/\1>|\$\$([\s\S]*?)\$\$/g, function(block) {
    if (block[0] === '<') return block;
    return '$$' + block.slice(2, -2).replace(/<\/?em>/g, '') + '$$';
  });
  return content;
}, 4);