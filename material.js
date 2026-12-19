// Paths in the original 1672 by 941 frame. Glass, trim and running gear stay photographic.
const body = new Path2D(`
 M117 755 L117 713 Q120 683 146 647 L164 614
 Q214 513 485 492 L609 488 Q779 485 827 473 L847 505
 L1210 498 L1253 504 L1312 528 L1342 537 L1354 552 L1353 566 L1374 596
 Q1380 665 1353 707 L1345 713
 C1356 540 1223 525 1209 740 L820 784
 C851 501 620 507 614 800 L431 798 L421 783 L305 786 L297 761 L403 755
 L421 764 L416 735 L400 707 L329 699 L181 688 L156 692
 L122 698 L142 696 L178 703 L169 736 L144 756 Z
`)
const cutouts = new Path2D(`
 M423 594 Q519 578 590 569 L651 579 Q605 633 481 657 Q463 659 423 594 Z
 M140 644 L164 605 Q221 579 404 594 Q427 623 448 678 L426 695
 L193 689 Q141 682 140 644 Z
 M460 727 Q541 681 592 709 L572 782 L477 784 Z
 M854 505 L906 499 L905 476 Q938 432 996 469 L997 498 L925 501 L917 529 L877 541 Z
 M1018 538 Q1037 514 1066 537 Q1059 565 1018 538 Z
 M1200 532 Q1218 510 1241 535 Q1228 559 1200 532 Z
 M616 672 L627 672 L627 686 L616 686 Z
 M827 570 L856 568 L858 583 L827 585 Z
 M270 568 L298 558 L298 571 L270 577 Z
`)
const roof = new Path2D(`
 M490 491 Q582 413 673 392 Q792 369 943 374
 Q1118 371 1253 473 L1311 529 L1252 504
 C1160 415 1046 382 971 391 Q929 391 847 505 L827 473
 Q897 390 939 382 Q746 378 674 402 Q613 415 513 491 Z
`)
export function paint(canvas,base,id){
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.clearRect(0,0,canvas.width,canvas.height)
 ctx.fill(body,'evenodd')
 if(id!==3) ctx.fill(roof)
 ctx.globalCompositeOperation='destination-out'
 ctx.fill(cutouts)
 ctx.globalCompositeOperation='source-in'
 ctx.drawImage(base,0,0)
 ctx.globalCompositeOperation='source-over'
 const patch=ctx.getImageData(110,370,1270,440)
 const p=patch.data
 for(let k=0;k<p.length;k+=4){
  if(!p[k+3])continue
  const y=(p[k]+2*p[k+1]+p[k+2])/4
  const diffuse=1-Math.exp(-y/28)
  const spec=Math.pow(y/255,1.3)
  const tint=id===1?[112,115,119]:[12,104,72]
  for(let c=0;c<3;c++)p[k+c]=tint[c]*diffuse+spec*(id===1?52:118)
 }
 ctx.putImageData(patch,110,370)
}
