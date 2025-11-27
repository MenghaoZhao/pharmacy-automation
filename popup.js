// 保存登录信息
 document.getElementById('saveBtn').addEventListener('click', function() {
   const username = document.getElementById('username').value;
   const password = document.getElementById('password').value;

   if (!username || !password) {
     showStatus('用户名和密码不能为空', 'error');
     return;
   }

   chrome.storage.sync.set({
     kinrayUsername: username,
     kinrayPassword: password
   }, function() {
     showStatus('登录信息保存成功', 'success');
   });
 });

 // 自动登录
document.getElementById('loginBtn').addEventListener('click', function() {
  // 获取用户输入的登录信息
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  
  // 检查是否输入了登录信息
  if (!username || !password) {
    showStatus('请先输入用户名和密码！', 'error');
    return;
  }
  
  // 保存登录信息到Chrome存储
  chrome.storage.sync.set({kinrayUsername: username, kinrayPassword: password}, function() {
    // 获取当前活动标签页
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const tab = tabs[0];
      // 检查当前页面是否是Kinray登录页面
      if (tab.url.includes('kinrayweblink.cardinalhealth.com/login')) {
        // 向内容脚本发送登录命令
        chrome.tabs.sendMessage(tab.id, {action: 'login'}, function(response) {
          if (response && response.status === 'success') {
            showStatus('登录成功', 'success');
          } else {
            showStatus('登录失败: ' + (response && response.error || '未知错误'), 'error');
          }
        });
      } else {
        // 打开Kinray登录页面
        chrome.tabs.create({url: 'https://kinrayweblink.cardinalhealth.com/login'}, function(newTab) {
          // 等待页面加载完成后发送登录命令
          chrome.tabs.onUpdated.addListener(function listener(tabId, changeInfo) {
            if (tabId === newTab.id && changeInfo.status === 'complete') {
              chrome.tabs.onUpdated.removeListener(listener);
              // 页面加载完成后直接发送登录消息
              chrome.tabs.sendMessage(newTab.id, {action: 'login'}, function(response) {
                if (response && response.status === 'success') {
                  showStatus('登录成功', 'success');
                } else {
                  showStatus('登录失败: ' + (response && response.error || '未知错误'), 'error');
                }
              });
            }
          });
        });
      }
    });
  });
});

 // 显示状态信息
 function showStatus(message, type) {
   const statusElement = document.getElementById('status');
   statusElement.textContent = message;
   statusElement.className = 'status ' + type;
 }

 // 页面加载时填充保存的登录信息
 document.addEventListener('DOMContentLoaded', function() {
   chrome.storage.sync.get(['kinrayUsername', 'kinrayPassword'], function(items) {
     if (items.kinrayUsername) {
       document.getElementById('username').value = items.kinrayUsername;
     }
     if (items.kinrayPassword) {
       document.getElementById('password').value = items.kinrayPassword;
     }
   });
 });