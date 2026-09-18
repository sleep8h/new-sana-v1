// 千分位分割
export const thousandsFormat = (num, decimal = 0, sep = ",") => {
  console.log(num, 'num')
  if(!num) return num;
  const [int, dec] = Number(num).toFixed(decimal).split(".");
  return int.replace(/(\d)(?=(\d{3})+$)/g, `$1${sep}`) + (dec ? `.${dec}` : "");
}