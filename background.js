// 插件安装时的初始化
chrome.runtime.onInstalled.addListener(function() {
  console.log('Kinray自动登录插件已安装');

  // 设置插件的默认配置
  chrome.storage.sync.set({
    kinrayUsername: '',
    kinrayPassword: ''
  }, function() {
    console.log('默认配置已设置');
  });

  // 监听标签页更新事件
  chrome.tabs.onUpdated.addListener(function(tabId, changeInfo, tab) {
    // 当Kinray登录页面加载完成时
    if (tab.url.includes('kinrayweblink.cardinalhealth.com/login') && changeInfo.status === 'complete') {
      console.log('Kinray登录页面已加载完成');
    }
  });
});

// 监听消息事件
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  console.log('收到消息:', request);

  // 可以在这里添加更多的消息处理逻辑
  if (request.action === 'someAction') {
    // 处理某种动作
    sendResponse({status: 'success', message: '动作已处理'});
  }

  return true;
});