require 'json'
package = JSON.parse(File.read(File.join(__dir__, 'package.json')))

Pod::Spec.new do |s|
  s.name = 'VegaNativeTransition'
  s.version = package['version']
  s.summary = 'Core Animation transitions for React Native on Apple platforms'
  s.homepage = 'https://github.com/jackkkonggg/ui'
  s.license = { :type => 'MIT', :file => 'LICENSE.md' }
  s.author = 'Vega Design'
  s.source = { :git => 'https://github.com/jackkkonggg/ui.git', :tag => "vega-native@#{s.version}" }
  s.osx.deployment_target = '15.0'
  s.ios.deployment_target = '16.0'
  s.source_files = 'transition/*.{h,mm}'
  s.ios.frameworks = 'UIKit'
  s.osx.frameworks = 'AppKit'
  s.frameworks = 'Foundation', 'QuartzCore'
  install_modules_dependencies(s)
end
