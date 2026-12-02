import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { Server } from 'node:http';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import sharp from 'sharp';
import { createApp } from '../../src/app.js';
import { User } from '../../src/modules/users/users.model.js';
import { Session } from '../../src/modules/auth/session.model.js';
import { Product } from '../../src/modules/catalog/catalog.model.js';
import { Cart } from '../../src/modules/carts/carts.model.js';
import { Wishlist } from '../../src/modules/wishlists/wishlists.model.js';
import { Order } from '../../src/modules/orders/orders.model.js';
import { Review } from '../../src/modules/reviews/reviews.model.js';
import { Notification } from '../../src/modules/notifications/notifications.model.js';
import { RateLimitBucket } from '../../src/infrastructure/security/rate-limit.model.js';
import { Inquiry } from '../../src/modules/storefront/inquiries.js';
let server:Server,origin:string,productId:string,aliceId:string,bobId:string,addressId:string,orderId:string,recoveryCode:string;
const originalPassword='A long unique password for testing 2026!';
const nextPassword='A different long testing password 2026!';
const database='commerce_account_test_'+process.pid;
class Browser {
  cookie=''; csrf='';
  async request(path:string,method='GET',body?:unknown,extra:Record<string,string>={}){
    if(method!=='GET'&&!this.csrf){const bootstrap=await this.request('/auth/csrf');this.csrf=bootstrap.body.data.csrfToken;}
    const response=await fetch(origin+'/api/v1'+path,{method,headers:{Origin:'http://localhost:3000',...(this.cookie?{Cookie:this.cookie}:{}),...(method==='GET'?{}:{'X-CSRF-Token':this.csrf}),...(body===undefined?{}:{'Content-Type':'application/json'}),...extra},...(body===undefined?{}:{body:JSON.stringify(body)})});
    for(const cookie of response.headers.getSetCookie()){this.cookie=cookie.split(';')[0]!;if(this.cookie.endsWith('=')){this.cookie='';this.csrf='';}}
    const result=await response.json().catch(()=>null);
    if(result?.data?.csrfToken)this.csrf=result.data.csrfToken;
    return {status:response.status,body:result,headers:response.headers};
  }
}
const alice=new Browser(),bob=new Browser();
test('local support inquiries validate requests and persist in this database', async () => {
  const visitor = new Browser();
  assert.equal((await fetch(origin + '/api/v1/storefront/inquiries', { method: 'POST' })).status, 403);
  const invalid = await visitor.request('/storefront/inquiries', 'POST', { name: 'A', email: 'bad', message: 'short', topic: 'support' });
  assert.equal(invalid.status, 400);
  const result = await visitor.request('/storefront/inquiries', 'POST', { name: 'Local Visitor', email: 'visitor@example.test', message: 'Please help me choose a printer.', topic: 'support' });
  assert.equal(result.status, 201);
  assert.match(result.body.data.reference, /^[a-f0-9]{24}$/);
  const record = await Inquiry.findById(result.body.data.reference);
  assert.equal(record!.message, 'Please help me choose a printer.');
  assert.equal(record!.status, 'received');
  assert.equal(result.headers.get('location'), null);
});
const address={label:'Home',fullName:'Alice Maker',phone:'+919876543210',line1:'12 Maker Street',line2:'Near the park',city:'Indore',region:'Madhya Pradesh',postalCode:'452001',country:'India',isDefault:true};
before(async()=>{
  await mongoose.connect('mongodb://127.0.0.1:27018/'+database);
  for(const model of [User,Session,Product,Cart,Wishlist,Order,Review,Notification,RateLimitBucket])await model.init();
  const product=await Product.create({slug:'test-p3c',name:'Test P3C',description:'Disposable integration fixture',image:'/images/navigation/p3c.webp',price:5500000,stock:null});productId=String(product._id);
  server=createApp().listen(0,'127.0.0.1');await new Promise<void>(resolve=>server.once('listening',resolve));const addr=server.address();assert(addr&&typeof addr!=='string');origin='http://127.0.0.1:'+addr.port;
});
after(async()=>{
  if(server)await new Promise<void>(resolve=>server.close(()=>resolve()));
  if(mongoose.connection.name===database)await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});
test('authentication rejects anonymous access, forged origins, missing CSRF and invalid input',async()=>{
  const anonymous=await fetch(origin+'/api/v1/account/profile');assert.equal(anonymous.status,401);
  const noCSRF=await fetch(origin+'/api/v1/auth/register',{method:'POST',headers:{Origin:'http://localhost:3000','Content-Type':'application/json'},body:JSON.stringify({})});assert.equal(noCSRF.status,403);
  await alice.request('/auth/csrf');
  assert.equal((await alice.request('/auth/register','POST',{},{Origin:'https://evil.example'})).status,403);
  assert.equal((await alice.request('/auth/register','POST',{name:'Maker',email:'invalid',password:'short',terms:true})).status,400);
  assert.equal((await alice.request('/auth/register','POST',{name:'Maker',email:'maker@example.test',password:originalPassword,terms:true,role:'admin'})).status,400);
});
test('signup signs in each user, normalizes emails, hashes passwords and keeps tokens out of DTOs',async()=>{
  const registered=await alice.request('/auth/register','POST',{name:'Alice Maker',email:'  ALICE@example.test ',password:originalPassword,terms:true});
  assert.equal(registered.status,201);aliceId=registered.body.data.user.id;recoveryCode=registered.body.data.recoveryCode;
  assert.equal(registered.body.data.user.email,'alice@example.test');assert.equal(registered.body.data.user.passwordHash,undefined);
  assert.match(registered.headers.get('set-cookie')!,/HttpOnly/);assert.match(registered.headers.get('set-cookie')!,/SameSite=Lax/i);
  const user=await User.findById(aliceId).select('+passwordHash +recoveryHash');assert.match(user!.passwordHash,/^\$argon2id\$/);assert.notEqual(user!.recoveryHash,recoveryCode);
  const session=await Session.findOne({userId:aliceId});assert.notEqual(session!.tokenHash,alice.cookie.split('=')[1]);
  const second=await bob.request('/auth/register','POST',{name:'Bob Maker',email:'bob@example.test',password:originalPassword,terms:true});assert.equal(second.status,201);bobId=second.body.data.user.id;
  assert.notEqual(aliceId,bobId);
  assert.equal((await alice.request('/auth/register','POST',{name:'Other',email:'alice@example.test',password:originalPassword,terms:true})).status,409);
  assert.equal((await alice.request('/auth/session')).body.data.user.id,aliceId);
});
test('profile and avatar are private; email changes require the current password',async()=>{
  assert.equal((await alice.request('/account/profile','PATCH',{name:'Alice Updated',email:'alice@example.test',phone:'+919999999999'})).status,200);
  assert.equal((await bob.request('/account/profile?userId='+aliceId)).body.data.email,'bob@example.test');
  assert.equal((await alice.request('/account/profile','PATCH',{name:'Alice',email:'other@example.test',phone:'',currentPassword:'wrong'})).status,400);
  assert.equal((await alice.request('/account/profile','PATCH',{name:'Alice',email:'bob@example.test',phone:'',currentPassword:originalPassword})).status,409);
  assert.equal((await bob.request('/account/profile','PATCH',{name:'Bob',email:'bob@example.test',phone:'',ownerId:aliceId})).status,400);
  const bytes=await sharp({create:{width:30,height:30,channels:3,background:'#00ae42'}}).png().toBuffer();
  assert.equal((await alice.request('/account/avatar','PUT',{image:'data:image/png;base64,'+bytes.toString('base64')})).status,200);
  const avatar=await fetch(origin+'/api/v1/account/avatar',{headers:{Cookie:alice.cookie}});assert.equal(avatar.status,200);assert.match(avatar.headers.get('content-type')!,/image\/webp/);assert.equal(avatar.headers.get('cache-control'),'no-store');
  assert.equal((await fetch(origin+'/api/v1/account/avatar?userId='+aliceId,{headers:{Cookie:bob.cookie}})).status,404);
  assert.equal((await alice.request('/account/avatar','PUT',{image:'data:image/svg+xml;base64,PHN2Zy8+'})).status,400);
  assert.equal((await alice.request('/account/avatar','PUT',{image:null})).status,200);
});
test('addresses support CRUD and exactly one default while enforcing ownership',async()=>{
  let result=await alice.request('/account/addresses','POST',address);assert.equal(result.status,201);addressId=result.body.data[0].id;
  result=await alice.request('/account/addresses','POST',{...address,label:'Office',isDefault:false});assert.equal(result.body.data.filter((a:{isDefault:boolean})=>a.isDefault).length,1);
  const office=result.body.data.find((a:{label:string})=>a.label==='Office').id;
  assert.equal((await alice.request('/account/addresses/'+office+'/default','PATCH')).status,200);
  assert.equal((await bob.request('/account/addresses/'+addressId,'PATCH',address)).status,404);
  assert.equal((await bob.request('/account/addresses/'+addressId,'DELETE')).status,404);
  assert.equal((await bob.request('/account/addresses/'+addressId+'/default','PATCH')).status,404);
  result=await alice.request('/account/addresses/'+office,'DELETE');assert.equal(result.body.data[0].isDefault,true);
  assert.equal((await bob.request('/account/addresses')).body.data.length,0);
});
test('wishlists and carts are owner-scoped, validated and use server product prices',async()=>{
  assert.equal((await alice.request('/account/wishlist','POST',{productId})).body.data.length,1);
  assert.equal((await alice.request('/account/wishlist','POST',{productId})).body.data.length,1);
  assert.equal((await bob.request('/account/wishlist')).body.data.length,0);
  assert.equal((await alice.request('/account/cart','POST',{productId,quantity:1,price:1})).status,400);
  assert.equal((await alice.request('/account/cart','POST',{productId,quantity:1})).body.data.total,5500000);
  assert.equal((await alice.request('/account/cart','PATCH',{productId,quantity:2})).body.data.total,11000000);
  assert.equal((await alice.request('/account/cart','PATCH',{productId,quantity:11})).status,400);
  assert.equal((await alice.request('/account/cart','PATCH',{productId,quantity:1})).status,200);
  assert.equal((await bob.request('/account/cart')).body.data.lines.length,0);
});
test('transactional COD checkout prevents stale carts, foreign addresses, price spoofing and duplicate orders',async()=>{
  const cart=(await alice.request('/account/cart')).body.data,key=randomUUID();
  const bobAddress=(await bob.request('/account/addresses','POST',{...address,fullName:'Bob Maker'})).body.data[0].id;
  assert.equal((await alice.request('/account/checkout','POST',{addressId:bobAddress,revision:cart.revision},{'Idempotency-Key':randomUUID()})).status,400);
  assert.equal((await alice.request('/account/checkout','POST',{addressId,revision:cart.revision-1},{'Idempotency-Key':randomUUID()})).status,409);
  assert.equal((await alice.request('/account/checkout','POST',{addressId,revision:cart.revision,total:1,paymentStatus:'paid'},{'Idempotency-Key':randomUUID()})).status,400);
  const placed=await Promise.all([1,2,3].map(()=>alice.request('/account/checkout','POST',{addressId,revision:cart.revision},{'Idempotency-Key':key})));
  for(const response of placed)assert.equal(response.status,201,JSON.stringify(response.body));
  orderId=placed[0]!.body.data.id;assert(placed.every(response=>response.body.data.id===orderId));
  assert.equal(await Order.countDocuments({ownerId:aliceId}),1);
  assert.equal(placed[0]!.body.data.total,5500000);assert.equal(placed[0]!.body.data.paymentStatus,'unpaid');assert.equal(placed[0]!.body.data.status,'pending');
  assert.equal((await alice.request('/account/cart')).body.data.lines.length,0);
  await Product.updateOne({_id:productId},{$set:{price:6500000}});
  assert.equal((await alice.request('/account/orders/'+orderId)).body.data.total,5500000);
  await Product.updateOne({_id:productId},{$set:{price:5500000}});
  assert.equal((await alice.request('/account/checkout','POST',{addressId,revision:cart.revision+1},{'Idempotency-Key':key})).status,409);
});
test('orders, reviews, notifications and sessions never allow another user to access or mutate records',async()=>{
  assert.equal((await bob.request('/account/orders')).body.data.items.length,0);
  assert.equal((await bob.request('/account/orders/'+orderId)).status,404);
  assert.equal((await bob.request('/account/orders/'+orderId+'/cancel','POST')).status,404);
  await Order.updateOne({_id:orderId},{$set:{status:'delivered',paymentStatus:'paid'}});
  const review={orderId,productId,rating:5,title:'Very useful printer',body:'The printer has been useful for my projects.'};
  assert.equal((await bob.request('/account/reviews','POST',review)).status,403);
  const own=await alice.request('/account/reviews','POST',review);assert.equal(own.status,201);const id=own.body.data.id;
  assert.equal((await alice.request('/account/reviews','POST',review)).status,409);
  assert.equal((await bob.request('/account/reviews/'+id,'PATCH',{rating:1,title:'Not my review',body:'This should not be allowed.'})).status,404);
  assert.equal((await bob.request('/account/reviews/'+id,'DELETE')).status,404);
  assert.equal((await alice.request('/account/reviews/'+id,'PATCH',{rating:4,title:'Updated experience',body:'An updated description of my own purchase.'})).status,200);
  assert.equal((await alice.request('/account/reviews/'+id,'DELETE')).status,200);
  const notice=await Notification.findOne({ownerId:aliceId});
  await bob.request('/account/notifications/'+notice!._id,'DELETE');assert(await Notification.exists({_id:notice!._id}));
  await bob.request('/account/notifications/'+notice!._id,'PATCH');assert.equal((await Notification.findById(notice!._id))!.read,false);
  const aliceSession=await Session.findOne({userId:aliceId});await bob.request('/auth/sessions/'+aliceSession!._id,'DELETE');assert(await Session.exists({_id:aliceSession!._id}));
});
test('two customers cannot reserve the last stock unit twice; cancellation restores inventory once',async()=>{
  const product=await Product.create({slug:'last-unit',name:'Last-unit test product',description:'Disposable fixture',image:'/images/navigation/p3c.webp',price:10000,stock:1});
  const pid=String(product._id);
  await alice.request('/account/cart','POST',{productId:pid,quantity:1});await bob.request('/account/cart','POST',{productId:pid,quantity:1});
  const ac=(await alice.request('/account/cart')).body.data,bc=(await bob.request('/account/cart')).body.data,ba=(await bob.request('/account/addresses')).body.data[0].id;
  const responses=await Promise.all([alice.request('/account/checkout','POST',{addressId,revision:ac.revision},{'Idempotency-Key':randomUUID()}),bob.request('/account/checkout','POST',{addressId:ba,revision:bc.revision},{'Idempotency-Key':randomUUID()})]);
  assert.deepEqual(responses.map(r=>r.status).sort(),[201,409]);assert.equal((await Product.findById(pid))!.stock,0);
  const index=responses.findIndex(r=>r.status===201),client=index===0?alice:bob,id=responses[index]!.body.data.id;
  assert.equal((await client.request('/account/orders/'+id+'/cancel','POST')).status,200);
  assert.equal((await client.request('/account/orders/'+id+'/cancel','POST')).status,200);
  assert.equal((await Product.findById(pid))!.stock,1);
});
test('password changes rotate cookies and revoke other devices; recovery codes are single-use',async()=>{
  const secondDevice=new Browser();assert.equal((await secondDevice.request('/auth/login','POST',{email:'alice@example.test',password:originalPassword})).status,200);
  const oldCookie=alice.cookie;
  assert.equal((await alice.request('/auth/password','PATCH',{currentPassword:'incorrect',newPassword:nextPassword})).status,400);
  const changed=await alice.request('/auth/password','PATCH',{currentPassword:originalPassword,newPassword:nextPassword});assert.equal(changed.status,200);assert.notEqual(alice.cookie,oldCookie);
  assert.equal((await secondDevice.request('/account/profile')).status,401);
  const check=new Browser();assert.equal((await check.request('/auth/login','POST',{email:'alice@example.test',password:originalPassword})).status,401);
  assert.equal((await check.request('/auth/login','POST',{email:'alice@example.test',password:nextPassword})).status,200);
  const recovery=new Browser();assert.equal((await recovery.request('/auth/recover','POST',{email:'alice@example.test',recoveryCode,newPassword:originalPassword})).status,200);
  assert.equal((await check.request('/account/profile')).status,401);
  assert.equal((await recovery.request('/auth/recover','POST',{email:'alice@example.test',recoveryCode,newPassword:nextPassword})).status,400);
  alice.cookie='';alice.csrf='';assert.equal((await alice.request('/auth/login','POST',{email:'ALICE@example.test',password:originalPassword})).status,200);
  const fresh=await alice.request('/auth/recovery-code','POST',{currentPassword:originalPassword});assert.match(fresh.body.data.recoveryCode,/^[a-f0-9]{32}$/);
});
test('preferences, notifications, session expiry and logout persist securely',async()=>{
  assert.equal((await alice.request('/account/preferences','PATCH',{orderUpdates:false,marketing:true})).body.data.preferences.marketing,true);
  assert.equal((await alice.request('/account/notifications/all','PATCH')).body.data.items.filter((n:{read:boolean})=>!n.read).length,0);
  const currentCookie=alice.cookie;assert.equal((await alice.request('/auth/logout','POST')).status,200);assert.equal(alice.cookie,'');
  assert.equal((await fetch(origin+'/api/v1/account/profile',{headers:{Cookie:currentCookie}})).status,401);
  await Session.updateMany({userId:bobId},{$set:{expiresAt:new Date(Date.now()-1000)}});
  assert.equal((await bob.request('/account/profile')).status,401);
});
