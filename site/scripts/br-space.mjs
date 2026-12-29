/**
 * Пробел перед <br /> в разметке страниц. В макете строки разделены переносом без пробела
 * («на себя<br />и сохранять»), и там, где стили скрывают перенос, слова слипались бы.
 * Пробел перед видимым переносом браузер не рисует, вид остальных ширин не меняется.
 */
export const brSpace = () => ({
  name: 'br-space',
  enforce: 'pre',
  transform(code, id) {
    if (!/\/src\/(generated|interactive)\/.*\.jsx$/.test(id.split('?')[0]) || !code.includes('<br />')) return null
    return { code: code.replace(/([^\s>{}])<br \/>(?=[^\s<{])/g, '$1 <br />'), map: null }
  },
})
