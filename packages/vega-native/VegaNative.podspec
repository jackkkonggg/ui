require 'json'
package = JSON.parse(File.read(File.join(__dir__, 'package.json')))

Pod::Spec.new do |s|
  s.name = 'VegaNative'
  s.version = package['version']
  s.summary = package['description']
  s.homepage = 'https://github.com/jackkkonggg/ui'
  s.license = { :type => 'MIT', :file => 'LICENSE.md' }
  s.author = 'Vega Design'
  s.source = { :git => 'https://github.com/jackkkonggg/ui.git', :tag => "vega-native@#{s.version}" }
  s.osx.deployment_target = '15.0'
  s.ios.deployment_target = '16.0'
  s.source_files = 'apple/*.m'
  s.osx.source_files = 'macos/*.m'
  s.ios.source_files = 'ios/*.m'
  s.frameworks = 'QuartzCore', 'CoreImage'
  s.dependency 'React-Core'
end
